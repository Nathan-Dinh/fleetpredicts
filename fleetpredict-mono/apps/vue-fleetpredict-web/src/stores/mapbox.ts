import { defineStore } from 'pinia'
import { ref, shallowRef, computed } from 'vue'
import type mapboxgl from 'mapbox-gl'
import type { RouteAlternative } from '@/types/routeOptimization'

export const useMapboxStore = defineStore('mapbox', () => {
  const map = shallowRef<mapboxgl.Map | null>(null)
  const startCoords = ref<[number, number] | null>(null)
  const endCoords = ref<[number, number] | null>(null)
  const distanceMiles = ref(0)
  const routeLoading = ref(false)
  const routeError = ref<string | null>(null)

  const routeAlternatives = ref<RouteAlternative[]>([])
  const selectedRouteIndex = ref<number | null>(null)
  const departureDateTime = ref('')

  const selectedRoute = computed(() =>
    selectedRouteIndex.value != null ? routeAlternatives.value[selectedRouteIndex.value] ?? null : null,
  )

  return {
    map,
    startCoords,
    endCoords,
    distanceMiles,
    routeLoading,
    routeError,
    routeAlternatives,
    selectedRouteIndex,
    departureDateTime,
    selectedRoute,
  }
})
