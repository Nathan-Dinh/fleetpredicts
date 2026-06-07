export interface Coords {
  lng: number
  lat: number
}

export interface RouteOptimizeRequestDto {
  start_coords: Coords
  end_coords: Coords
  departure_datetime: string
  vehicle_id?: string | null
}

export interface WeatherCondition {
  lat: number
  lng: number
  weather: string
  temp_fahrenheit: number
  wind_speed_mph: number
  visibility_miles: number
  precipitation_mm: number
  alerts: string[]
}

export interface RouteAlternative {
  geometry: { type: string; coordinates: [number, number][] }
  distance_miles: number
  duration_seconds: number
  traffic_score: number
  weather_conditions: WeatherCondition[]
  fuel_cost_estimate: number | null
  composite_score: number
}

export interface RouteOptimizeResponseDto {
  alternatives: RouteAlternative[]
}
