import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import type { MapboxFeature, MapboxGeocodingResponse } from '@/types/mapbox'
import type { RouteAlternative } from '@/types/routeOptimization'
import { useMapboxStore } from '@/stores/mapbox'

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string
const GEOCODING_BASE = 'https://api.mapbox.com/geocoding/v5/mapbox.places'

const BEST_ROUTE_COLOR = '#3b82f6'
const BEST_ROUTE_WIDTH = 5

let startMarker: mapboxgl.Marker | null = null
let endMarker: mapboxgl.Marker | null = null

export function useMapbox() {
  const mapboxStore = useMapboxStore()

  function initMap(container: HTMLElement) {
    mapboxgl.accessToken = MAPBOX_TOKEN
    mapboxStore.map = new mapboxgl.Map({
      container,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [-98.5, 39.8],
      zoom: 3,
      interactive: false,
    })
  }

  async function searchLocations(query: string): Promise<MapboxFeature[]> {
    if (!query || query.length < 3) return []

    const url = `${GEOCODING_BASE}/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&autocomplete=true&limit=5`

    try {
      const res = await fetch(url)
      const data: MapboxGeocodingResponse = await res.json()
      return data.features || []
    } catch {
      return []
    }
  }

  function updateMarker(type: 'start' | 'end', coords: [number, number]) {
    if (!mapboxStore.map) return

    if (type === 'start') {
      startMarker?.remove()
      startMarker = new mapboxgl.Marker({ color: '#22c55e' }).setLngLat(coords).addTo(mapboxStore.map)
    } else {
      endMarker?.remove()
      endMarker = new mapboxgl.Marker({ color: '#ef4444' }).setLngLat(coords).addTo(mapboxStore.map)
    }

    if ((type === 'start' && !mapboxStore.endCoords) || (type === 'end' && !mapboxStore.startCoords)) {
      mapboxStore.map.flyTo({ center: coords, zoom: 12 })
    }
  }

  function setStartLocation(coords: [number, number]) {
    mapboxStore.startCoords = coords
    updateMarker('start', coords)
  }

  function setEndLocation(coords: [number, number]) {
    mapboxStore.endCoords = coords
    updateMarker('end', coords)
  }

  function clearStartLocation() {
    mapboxStore.startCoords = null
    mapboxStore.distanceMiles = 0
    startMarker?.remove()
    startMarker = null
    clearRoutes()
  }

  function clearEndLocation() {
    mapboxStore.endCoords = null
    mapboxStore.distanceMiles = 0
    endMarker?.remove()
    endMarker = null
    clearRoutes()
  }

  function renderRoute(
    geometry: { type: string; coordinates: [number, number][] },
    color: string,
    width: number,
    sourceId: string,
  ) {
    if (!mapboxStore.map) return

    const geojson: GeoJSON.Feature<GeoJSON.LineString> = {
      type: 'Feature',
      properties: {},
      geometry: geometry as GeoJSON.LineString,
    }

    const source = mapboxStore.map.getSource(sourceId) as mapboxgl.GeoJSONSource | undefined
    if (source) {
      source.setData(geojson)
      mapboxStore.map.setPaintProperty(`${sourceId}-line`, 'line-color', color)
      mapboxStore.map.setPaintProperty(`${sourceId}-line`, 'line-width', width)
    } else {
      mapboxStore.map.addSource(sourceId, { type: 'geojson', data: geojson })
      mapboxStore.map.addLayer({
        id: `${sourceId}-line`,
        type: 'line',
        source: sourceId,
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': color, 'line-width': width, 'line-opacity': 0.8 },
      })
    }
  }

  function renderRouteAlternatives(alternatives: RouteAlternative[]) {
    if (!mapboxStore.map) return

    clearRoutes()

    // Only render the best route (index 0)
    const best = alternatives[0]
    if (best) {
      renderRoute(best.geometry, BEST_ROUTE_COLOR, BEST_ROUTE_WIDTH, `route-0`)
      fitBoundsToGeometry(best.geometry)
    }
  }

  function highlightRoute(index: number) {
    if (!mapboxStore.map) return

    const route = mapboxStore.routeAlternatives[index]
    if (route) {
      fitBoundsToGeometry(route.geometry)
    }
  }

  function clearRoutes() {
    if (!mapboxStore.map) return

    const layerId = 'route-0-line'
    const sourceId = 'route-0'
    if (mapboxStore.map.getLayer(layerId)) mapboxStore.map.removeLayer(layerId)
    if (mapboxStore.map.getSource(sourceId)) mapboxStore.map.removeSource(sourceId)
  }

  function fitBoundsToGeometry(geometry: { coordinates: [number, number][] }) {
    if (!mapboxStore.map || geometry.coordinates.length === 0) return

    const bounds = new mapboxgl.LngLatBounds()
    geometry.coordinates.forEach((coord) => bounds.extend(coord))
    mapboxStore.map.fitBounds(bounds, { padding: 60 })
  }

  function cleanup() {
    clearRoutes()
    startMarker?.remove()
    endMarker?.remove()
    startMarker = null
    endMarker = null
    mapboxStore.map?.remove()
    mapboxStore.map = null
  }

  return {
    searchLocations,
    initMap,
    setStartLocation,
    setEndLocation,
    clearStartLocation,
    clearEndLocation,
    renderRoute,
    renderRouteAlternatives,
    highlightRoute,
    clearRoutes,
    fitBoundsToGeometry,
    cleanup,
  }
}
