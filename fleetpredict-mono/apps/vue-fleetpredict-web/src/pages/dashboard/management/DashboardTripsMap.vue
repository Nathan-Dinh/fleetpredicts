<template>
  <div
    class="flex gap-6 max-lg:flex-col"
    style="height: calc(100vh - 260px); min-height: 500px"
  >
    <!-- Map -->
    <div
      class="flex-1 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 overflow-hidden transition-colors duration-300"
    >
      <div ref="mapContainerRef" class="w-full h-full" />
    </div>

    <!-- Trip list panel -->
    <div
      class="w-[360px] max-lg:w-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 overflow-hidden flex flex-col transition-colors duration-300"
    >
      <div class="p-5! border-b border-slate-200/50 dark:border-slate-700/50">
        <div class="flex items-center gap-3 mb-4!">
          <div
            class="w-10 h-10 rounded-sm bg-linear-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-md"
          >
            <v-icon icon="mdi-road-variant" size="22" color="white" />
          </div>
          <div>
            <h2 class="text-base font-bold text-slate-900 dark:text-white">Trips</h2>
            <p class="text-xs text-gray-500 dark:text-gray-400">Select a trip to view its route</p>
          </div>
        </div>
        <v-menu v-model="dateMenuOpen" :close-on-content-click="false" location="bottom">
          <template #activator="{ props }">
            <v-text-field
              v-bind="props"
              :model-value="displayDate"
              readonly
              prepend-inner-icon="mdi-calendar"
              density="compact"
              variant="outlined"
              hide-details
            />
          </template>
          <v-date-picker v-model="selectedDate" @update:model-value="dateMenuOpen = false" />
        </v-menu>
      </div>

      <div class="flex-1 overflow-y-auto p-3!">
        <div v-if="tripsForDate.length > 0" class="flex flex-col gap-2">
          <div
            v-for="trip in tripsForDate"
            :key="trip.id"
            class="group flex items-center gap-3 p-3! rounded-sm border cursor-pointer transition-all duration-200"
            :class="[
              trip.id === selectedTripId
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                : 'border-slate-200/50 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50/50 dark:bg-slate-800/50',
              !trip.route_geometry ? 'opacity-60' : '',
            ]"
            @click="selectTrip(trip)"
          >
            <div
              class="w-10 h-10 rounded-sm bg-linear-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center shrink-0"
            >
              <v-icon icon="mdi-map-marker-path" size="20" color="grey-darken-1" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="font-bold text-sm text-slate-900 dark:text-white truncate">
                {{ trip.purpose }}
              </div>
              <div
                v-if="trip.start_location || trip.end_location"
                class="text-xs text-gray-500 dark:text-gray-400 truncate"
              >
                {{ trip.start_location }}{{ trip.start_location && trip.end_location ? ' → ' : ''
                }}{{ trip.end_location }}
              </div>
              <div class="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                {{ trip.distance_miles.toFixed(1) }} mi
              </div>
            </div>
            <v-btn
              icon="mdi-open-in-new"
              variant="text"
              size="small"
              aria-label="View trip details"
              @click.stop="goToDetail(trip.id)"
            />
          </div>
        </div>
        <div v-else class="flex flex-col items-center justify-center py-12 text-center">
          <div
            class="w-16 h-16 rounded-full bg-linear-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center mb-4"
          >
            <v-icon icon="mdi-calendar-blank" size="32" color="grey-lighten-1" />
          </div>
          <p class="text-sm font-semibold text-gray-600 dark:text-gray-300">No trips on this date</p>
          <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">Pick another date or log a new trip</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useTrips } from '@/composables/api/core/organization/useTrips'
import { useTripsStore } from '@/stores/trips'
import { useMapbox } from '@/composables/infrastructure/useMapbox'
import { useMapboxStore } from '@/stores/mapbox'
import type { Trip } from '@/types/trip'

const router = useRouter()
const { fetchTrips } = useTrips()
const { trips } = storeToRefs(useTripsStore())
const {
  initMap,
  renderRoute,
  setStartLocation,
  setEndLocation,
  fitBoundsToGeometry,
  cleanup: cleanupMap,
} = useMapbox()
const mapboxStore = useMapboxStore()

const mapContainerRef = ref<HTMLElement | null>(null)
const selectedDate = ref<Date>(new Date())
const selectedTripId = ref<string | null>(null)
const dateMenuOpen = ref(false)

const selectedDateStr = computed(() => {
  const d = selectedDate.value
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

const displayDate = computed(() =>
  selectedDate.value.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
)

const tripsForDate = computed(() =>
  [...trips.value]
    .filter((t) => t.date === selectedDateStr.value)
    .sort((a, b) => (a.departure_datetime || '').localeCompare(b.departure_datetime || '')),
)

watch(selectedDate, () => {
  selectedTripId.value = null
})

onMounted(async () => {
  if (trips.value.length === 0) {
    await fetchTrips()
  }
  await nextTick()
  if (!mapContainerRef.value) return

  initMap(mapContainerRef.value)
  await new Promise<void>((resolve) => {
    if (mapboxStore.map) {
      mapboxStore.map.on('load', () => resolve())
    } else {
      resolve()
    }
  })
})

onUnmounted(() => {
  cleanupMap()
})

function selectTrip(trip: Trip) {
  selectedTripId.value = trip.id
  if (!trip.route_geometry) return

  const geometry = trip.route_geometry as { type: string; coordinates: [number, number][] }
  renderRoute(geometry, '#3b82f6', 5, 'saved-route')
  if (trip.start_coords) {
    setStartLocation([trip.start_coords.lng, trip.start_coords.lat])
  }
  if (trip.end_coords) {
    setEndLocation([trip.end_coords.lng, trip.end_coords.lat])
  }
  fitBoundsToGeometry(geometry)
}

function goToDetail(id: string) {
  router.push({ name: 'dashboard-trip-detail', params: { id } })
}
</script>
