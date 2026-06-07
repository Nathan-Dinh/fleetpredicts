import { SupabaseClient } from '@supabase/supabase-js'
import type {
  RouteOptimizeRequestDto,
  RouteAlternative,
  WeatherCondition,
  RouteOptimizeResponseDto,
} from '../../domain/dto/routeOptimizationDto.js'
import { getOrganizationId } from '../shared/getOrganizationId.js'

const DIRECTIONS_BASE = 'https://api.mapbox.com/directions/v5/mapbox/driving-traffic'
const WEATHER_BASE = 'https://api.openweathermap.org/data/2.5/weather'
const METERS_TO_MILES = 0.000621371

export function routeOptimizationService(supabase: SupabaseClient, mapboxToken: string, weatherApiKey: string) {
  async function optimizeRoute(userId: string, request: RouteOptimizeRequestDto): Promise<RouteOptimizeResponseDto> {
    const organizationId = await getOrganizationId(supabase, userId)

    // Fetch vehicle MPG and org fuel price in parallel
    const [vehicleMpg, fuelPrice] = await Promise.all([
      _fetchVehicleMpg(organizationId, request.vehicle_id),
      _fetchFuelPrice(organizationId),
    ])

    // Fetch routes from Mapbox Directions API (traffic-aware)
    const mapboxRoutes = await _fetchMapboxRoutes(request)

    if (mapboxRoutes.length === 0) {
      return { alternatives: [] }
    }

    // Fetch weather for all routes in parallel
    const routesWithWeather = await Promise.all(
      mapboxRoutes.map(async (route) => {
        const weather = await _fetchWeatherAlongRoute(route.geometry.coordinates)
        return { ...route, weather }
      }),
    )

    // Build scored alternatives
    const alternatives: RouteAlternative[] = routesWithWeather.map((route) => {
      const distanceMiles = Math.round(route.distance * METERS_TO_MILES * 10) / 10
      const fuelCost = _calculateFuelCost(distanceMiles, vehicleMpg, fuelPrice)
      const trafficScore = _calculateTrafficScore(route.duration, route.duration_typical)
      const weatherScore = _calculateWeatherScore(route.weather)

      return {
        geometry: route.geometry,
        distance_miles: distanceMiles,
        duration_seconds: Math.round(route.duration),
        traffic_score: trafficScore,
        weather_conditions: route.weather,
        fuel_cost_estimate: fuelCost,
        composite_score: 0, // calculated after normalization
      }
    })

    // Normalize and compute composite scores
    _computeCompositeScores(alternatives)

    // Sort by composite score descending (best first)
    alternatives.sort((a, b) => b.composite_score - a.composite_score)

    return { alternatives }
  }

  async function _fetchVehicleMpg(organizationId: string, vehicleId?: string | null): Promise<number | null> {
    if (!vehicleId) return null

    const { data } = await supabase
      .from('vehicles')
      .select('mpg')
      .eq('id', vehicleId)
      .eq('organization_id', organizationId)
      .single()

    return data?.mpg ?? null
  }

  async function _fetchFuelPrice(organizationId: string): Promise<number | null> {
    const { data } = await supabase
      .from('organizations')
      .select('fuel_price_per_gallon')
      .eq('id', organizationId)
      .single()

    return data?.fuel_price_per_gallon ?? null
  }

  interface MapboxRoute {
    distance: number
    duration: number
    duration_typical: number
    geometry: { type: string; coordinates: [number, number][] }
  }

  async function _fetchMapboxRoutes(request: RouteOptimizeRequestDto): Promise<MapboxRoute[]> {
    const { start_coords, end_coords, departure_datetime } = request
    const coords = `${start_coords.lng},${start_coords.lat};${end_coords.lng},${end_coords.lat}`

    const params = new URLSearchParams({
      access_token: mapboxToken,
      geometries: 'geojson',
      overview: 'full',
      alternatives: 'true',
    })

    if (departure_datetime) {
      params.set('depart_at', departure_datetime)
    }

    let response = await fetch(`${DIRECTIONS_BASE}/${coords}?${params}`)

    // Fallback: if depart_at fails (402 = requires paid plan), retry without it
    if (response.status === 402 && departure_datetime) {
      params.delete('depart_at')
      response = await fetch(`${DIRECTIONS_BASE}/${coords}?${params}`)
    }

    if (!response.ok) {
      throw new Error(`Mapbox Directions API responded with status ${response.status}`)
    }

    const data = (await response.json()) as {
      code: string
      routes?: { distance: number; duration: number; duration_typical?: number; geometry: { type: string; coordinates: [number, number][] } }[]
    }

    if (data.code !== 'Ok' || !data.routes?.length) {
      return []
    }

    return data.routes.slice(0, 3).map((r) => ({
      distance: r.distance,
      duration: r.duration,
      duration_typical: r.duration_typical ?? r.duration,
      geometry: r.geometry,
    }))
  }

  async function _fetchWeatherAlongRoute(coordinates: [number, number][]): Promise<WeatherCondition[]> {
    if (!weatherApiKey || coordinates.length === 0) return []

    // Sample 5 evenly spaced points along the route
    const sampleIndices = [0, 0.25, 0.5, 0.75, 1].map((pct) =>
      Math.min(Math.floor(pct * (coordinates.length - 1)), coordinates.length - 1),
    )
    const samplePoints = sampleIndices.map((i) => coordinates[i]!)

    const results = await Promise.allSettled(
      samplePoints.map(async ([lng, lat]) => {
        const url = `${WEATHER_BASE}?lat=${lat}&lon=${lng}&appid=${weatherApiKey}&units=imperial`
        const res = await fetch(url)
        if (!res.ok) throw new Error(`Weather API status ${res.status}`)
        return (await res.json()) as {
          weather?: { main: string }[]
          main?: { temp: number }
          wind?: { speed: number }
          visibility?: number
          rain?: { '1h'?: number }
          snow?: { '1h'?: number }
        }
      }),
    )

    const conditions: WeatherCondition[] = []

    for (let i = 0; i < results.length; i++) {
      const result = results[i]!
      if (result.status === 'fulfilled') {
        const d = result.value
        const [lng, lat] = samplePoints[i]!
        conditions.push({
          lat,
          lng,
          weather: d.weather?.[0]?.main ?? 'Unknown',
          temp_fahrenheit: d.main?.temp ?? 0,
          wind_speed_mph: d.wind?.speed ?? 0,
          visibility_miles: (d.visibility ?? 10000) / 1609.34,
          precipitation_mm: d.rain?.['1h'] ?? d.snow?.['1h'] ?? 0,
          alerts: [],
        })
      }
    }

    return conditions
  }

  function _calculateFuelCost(distanceMiles: number, mpg: number | null, fuelPrice: number | null): number | null {
    if (mpg == null || mpg <= 0 || fuelPrice == null || fuelPrice <= 0) return null
    return Math.round((distanceMiles / mpg) * fuelPrice * 100) / 100
  }

  function _calculateTrafficScore(durationSeconds: number, durationTypicalSeconds: number): number {
    const ratio = durationSeconds / durationTypicalSeconds
    // ratio of 1.0 = typical traffic = score 100, ratio of 1.5+ = heavy traffic = score 0
    const score = 100 - (ratio - 1) * 200
    return Math.round(Math.max(0, Math.min(100, score)))
  }

  function _calculateWeatherScore(conditions: WeatherCondition[]): number {
    if (conditions.length === 0) return 50 // neutral if no data

    let totalScore = 0
    for (const c of conditions) {
      // Visibility: 10+ miles = 100, 0 miles = 0
      const visScore = Math.min(100, (c.visibility_miles / 10) * 100)
      // Precipitation: 0mm = 100, 10mm+ = 0
      const precipScore = Math.max(0, 100 - c.precipitation_mm * 10)
      // Wind: 0mph = 100, 50mph+ = 0
      const windScore = Math.max(0, 100 - c.wind_speed_mph * 2)
      totalScore += visScore * 0.4 + precipScore * 0.4 + windScore * 0.2
    }

    return Math.round(totalScore / conditions.length)
  }

  function _computeCompositeScores(alternatives: RouteAlternative[]): void {
    if (alternatives.length === 0) return

    // Normalize fuel scores (lowest cost = 100, scale others)
    const fuelCosts = alternatives.map((a) => a.fuel_cost_estimate).filter((c): c is number => c != null)
    const minFuel = fuelCosts.length > 0 ? Math.min(...fuelCosts) : 0
    const maxFuel = fuelCosts.length > 0 ? Math.max(...fuelCosts) : 0

    // Normalize duration scores (shortest = 100, scale others)
    const durations = alternatives.map((a) => a.duration_seconds)
    const minDuration = Math.min(...durations)
    const maxDuration = Math.max(...durations)

    for (const alt of alternatives) {
      const trafficScore = alt.traffic_score
      const weatherScore = _calculateWeatherScore(alt.weather_conditions)

      let fuelScore = 50 // neutral if no fuel data

      if (alt.fuel_cost_estimate != null && maxFuel > minFuel)
        fuelScore = 100 - ((alt.fuel_cost_estimate - minFuel) / (maxFuel - minFuel)) * 100
      else if (alt.fuel_cost_estimate != null) fuelScore = 100 // all same cost

      let durationScore = 100
      if (maxDuration > minDuration)
        durationScore = 100 - ((alt.duration_seconds - minDuration) / (maxDuration - minDuration)) * 100

      alt.composite_score = Math.round(
        trafficScore * 0.4 + weatherScore * 0.25 + fuelScore * 0.2 + durationScore * 0.15,
      )
    }
  }

  return { optimizeRoute }
}
