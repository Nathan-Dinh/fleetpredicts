<template>
  <div class="min-h-0 flex flex-col p-4! max-sm:p-2 overflow-y-auto">
    <!-- Back nav -->
    <div class="flex justify-end align-middle">
      <v-btn
        variant="text"
        prepend-icon="mdi-arrow-left"
        class="text-none text-slate-600 dark:text-slate-300 mb-2!"
        @click="router.push({ name: 'member-trips' })"
      >
        Back to Trips
      </v-btn>
    </div>

    <!-- Loading skeleton -->
    <template v-if="isLoading">
      <div class="flex flex-col gap-4">
        <v-skeleton-loader type="card" class="rounded-sm" />
        <v-skeleton-loader type="card" class="rounded-sm" />
      </div>
    </template>

    <!-- Trip not found -->
    <template v-else-if="!trip">
      <div class="flex-1 flex flex-col items-center justify-center text-center py-20">
        <div class="w-24 h-24 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-6">
          <v-icon icon="mdi-road-variant" size="48" color="grey-lighten-1" />
        </div>
        <p class="text-xl font-bold text-slate-700 dark:text-slate-200 mb-2">Trip not found</p>
        <p class="text-sm text-slate-500 dark:text-slate-400 mb-6">
          The trip you're looking for doesn't exist or may have been removed.
        </p>
        <v-btn
          color="primary"
          prepend-icon="mdi-arrow-left"
          class="text-none"
          rounded="sm"
          @click="router.push({ name: 'member-trips' })"
        >
          Back to Trips
        </v-btn>
      </div>
    </template>

    <!-- Trip detail content -->
    <template v-else>
      <!-- Header card -->
      <div
        class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 p-6! mb-4 shrink-0 transition-colors duration-300"
      >
        <div class="flex items-start justify-between gap-4 max-sm:flex-col">
          <div class="flex items-center gap-4">
            <div
              class="w-16 h-16 rounded-sm bg-linear-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 flex flex-col items-center justify-center shrink-0"
            >
              <span class="text-[10px] font-bold text-slate-500 dark:text-slate-300 uppercase leading-none">
                {{ getMonthShort(trip.date) }}
              </span>
              <span class="text-2xl font-black text-slate-800 dark:text-white leading-none">
                {{ getDay(trip.date) }}
              </span>
              <span class="text-[10px] text-slate-400 dark:text-slate-400 leading-none mt-0.5">
                {{ getYear(trip.date) }}
              </span>
            </div>
            <div>
              <h1 class="text-2xl max-sm:text-xl font-black text-slate-900 dark:text-white leading-tight">
                {{ trip.purpose }}
              </h1>
              <p class="text-xs text-slate-400 dark:text-slate-500 mt-1">Logged {{ formatDate(trip.created_at) }}</p>
            </div>
          </div>
          <div
            class="inline-flex items-center gap-2 px-3 py-2 bg-linear-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/30 dark:to-teal-900/30 rounded-sm border border-emerald-100 dark:border-emerald-800/50 shrink-0"
          >
            <v-icon icon="mdi-cash" size="18" color="success" />
            <span class="font-bold text-emerald-600 dark:text-emerald-400">{{ formatReimbursement(trip) }}</span>
          </div>
        </div>

        <!-- Trip details strip -->
        <div class="flex flex-wrap gap-x-6 gap-y-3 mt-4! pt-4! border-t border-slate-200/70 dark:border-slate-700/70">
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Vehicle</p>
            <v-btn
              v-if="trip.vehicle_id"
              variant="tonal"
              size="small"
              rounded="sm"
              color="blue"
              class="text-none! px-3!"
              :to="{ name: 'member-vehicle-detail', params: { id: trip.vehicle_id } }"
              prepend-icon="mdi-car"
            >
              {{ tripVehicle?.name }}
            </v-btn>
            <span v-else class="text-sm text-slate-400 dark:text-slate-500 italic">No vehicle</span>
          </div>
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Driver</p>
            <div
              v-if="trip.driver"
              class="inline-flex items-center gap-2 px-3 py-1 bg-violet-50 dark:bg-violet-900/30 rounded-sm"
            >
              <v-icon icon="mdi-account-tie" size="14" color="deep-purple" />
              <span class="text-sm font-medium text-violet-700 dark:text-violet-300">{{
                formatMemberName(trip.driver)
              }}</span>
            </div>
            <span v-else class="text-sm text-slate-400 dark:text-slate-500 italic">—</span>
          </div>
          <div v-if="trip.start_location">
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Start</p>
            <div class="flex items-center gap-1.5">
              <v-icon icon="mdi-map-marker" size="14" color="green" />
              <span class="text-sm text-slate-700 dark:text-slate-300">{{ trip.start_location }}</span>
            </div>
          </div>
          <div v-if="trip.end_location">
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">End</p>
            <div class="flex items-center gap-1.5">
              <v-icon icon="mdi-map-marker-check" size="14" color="red" />
              <span class="text-sm text-slate-700 dark:text-slate-300">{{ trip.end_location }}</span>
            </div>
          </div>
          <div v-if="trip.notes" class="w-full">
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Notes</p>
            <p class="text-sm text-slate-700 dark:text-slate-300">{{ trip.notes }}</p>
          </div>
        </div>

        <!-- Safety check warning -->
        <v-alert
          v-if="tripVehicle && !tripVehicle.safety_check_current"
          type="warning"
          variant="tonal"
          density="compact"
          class="mt-4!"
        >
          <span class="text-sm font-medium">Safety inspection has not been completed in the last 6 months for this vehicle.</span>
        </v-alert>

        <!-- DVIR inspection warning -->
        <v-alert v-if="tripVehicle && !dvirId" type="warning" variant="tonal" density="compact" class="mt-4!">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <span class="text-sm font-medium">Vehicle inspection has not been completed today for this vehicle.</span>
          </div>
        </v-alert>
      </div>

      <!-- Route Map -->
      <div
        v-if="trip.route_geometry"
        class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 p-6! mb-4 shrink-0 transition-colors duration-300"
      >
        <div class="flex items-center justify-between gap-3 mb-4 flex-wrap">
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 rounded-sm bg-linear-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/30"
            >
              <v-icon icon="mdi-map" size="22" color="white" />
            </div>
            <div>
              <h2 class="text-lg font-bold text-slate-900 dark:text-white">Route Map</h2>
              <p class="text-xs text-slate-400 dark:text-slate-500">Saved route from trip creation</p>
            </div>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <v-menu v-if="trip.start_coords && trip.end_coords">
              <template #activator="{ props: menuProps }">
                <v-btn
                  variant="tonal"
                  prepend-icon="mdi-map-marker-path"
                  append-icon="mdi-chevron-down"
                  class="text-none"
                  rounded="sm"
                  v-bind="menuProps"
                >
                  Open in Maps
                </v-btn>
              </template>
              <v-list density="compact">
                <v-list-item @click="openInGoogleMaps">
                  <template #prepend>
                    <v-icon icon="mdi-google" size="18" />
                  </template>
                  <v-list-item-title>Google Maps</v-list-item-title>
                </v-list-item>
                <v-list-item @click="openInAppleMaps">
                  <template #prepend>
                    <v-icon icon="mdi-apple" size="18" />
                  </template>
                  <v-list-item-title>Apple Maps</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
          </div>
        </div>

        <!-- Route metrics -->
        <div class="flex flex-wrap gap-x-6 gap-y-3 mb-4! pb-4! border-b border-slate-200/70 dark:border-slate-700/70">
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Distance</p>
            <div class="flex items-center gap-1.5">
              <v-icon icon="mdi-map-marker-distance" size="18" color="indigo" />
              <span class="text-sm font-black text-slate-900 dark:text-white">{{
                trip.distance_miles.toFixed(1)
              }}</span>
              <span class="text-xs text-slate-400 dark:text-slate-500">mi</span>
            </div>
          </div>
          <div v-if="trip.route_duration_seconds != null">
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Time</p>
            <div class="flex items-center gap-1.5">
              <v-icon icon="mdi-clock-outline" size="18" color="indigo" />
              <span class="text-sm font-black text-slate-900 dark:text-white">{{ formatDuration(trip.route_duration_seconds) }}</span>
            </div>
          </div>
          <div v-if="trip.fuel_cost_estimate != null">
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Fuel Cost</p>
            <div class="flex items-center gap-1.5">
              <v-icon icon="mdi-gas-station" size="18" color="orange" />
              <span class="text-sm font-bold text-orange-600 dark:text-orange-400">${{ trip.fuel_cost_estimate.toFixed(2) }}</span>
            </div>
          </div>
          <div v-if="trip.traffic_score != null">
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Traffic</p>
            <v-chip size="small" :color="getScoreColor(trip.traffic_score)" variant="tonal">
              {{ trip.traffic_score }} / 100
            </v-chip>
          </div>
        </div>
        <div ref="routeMapContainerRef" class="w-full h-80 rounded-sm overflow-hidden" />
      </div>

      <!-- Safety Inspection -->
      <div
        v-if="trip.vehicle_id"
        class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 p-6! mb-4 shrink-0 transition-colors duration-300"
      >
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 rounded-sm bg-linear-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/30"
            >
              <v-icon icon="mdi-shield-check" size="22" color="white" />
            </div>
            <div>
              <h2 class="text-lg font-bold text-slate-900 dark:text-white">Safety Inspection</h2>
              <p class="text-xs text-slate-400 dark:text-slate-500">Periodic vehicle safety inspection (every 6 months)</p>
            </div>
          </div>
          <span
            class="text-xs font-bold px-2 py-0.5 rounded-sm"
            :class="
              tripVehicle?.safety_check_current
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
                : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400'
            "
          >
            {{ tripVehicle?.safety_check_current ? 'Completed' : 'Not Completed' }}
          </span>
        </div>
      </div>

      <!-- DVIR Vehicle Inspection -->
      <div
        v-if="trip.vehicle_id"
        class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 p-6! mb-4 shrink-0 transition-colors duration-300"
      >
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 rounded-sm bg-linear-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30"
            >
              <v-icon icon="mdi-clipboard-check-outline" size="22" color="white" />
            </div>
            <div>
              <h2 class="text-lg font-bold text-slate-900 dark:text-white">Vehicle Inspection</h2>
              <p class="text-xs text-slate-400 dark:text-slate-500">DVIR - Driver Vehicle Inspection Report</p>
            </div>
          </div>
          <span
            class="text-xs font-bold px-2 py-0.5 rounded-sm"
            :class="
              dvirId
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
                : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400'
            "
          >
            {{ dvirId ? 'Completed' : 'Not Completed' }}
          </span>
        </div>

        <div class="mt-4! pt-4! border-t border-slate-200/70 dark:border-slate-700/70">
          <v-btn
            variant="tonal"
            color="primary"
            :prepend-icon="dvirId ? 'mdi-clipboard-edit-outline' : 'mdi-clipboard-plus-outline'"
            class="text-none"
            rounded="sm"
            @click="showDvirDialog = true"
          >
            {{ dvirId ? 'Update Vehicle Inspection' : 'Complete Vehicle Inspection' }}
          </v-btn>
        </div>
      </div>

      <!-- No vehicle assigned -->
      <div
        v-if="!trip.vehicle_id"
        class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 p-6! mb-4 shrink-0 transition-colors duration-300"
      >
        <div class="flex flex-col items-center justify-center text-center py-8">
          <div class="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-4">
            <v-icon icon="mdi-car-off" size="32" color="grey-lighten-1" />
          </div>
          <p class="text-base font-bold text-slate-700 dark:text-slate-200 mb-1">No vehicle assigned</p>
          <p class="text-sm text-slate-500 dark:text-slate-400">
            No vehicle was assigned to this trip.
          </p>
        </div>
      </div>
    </template>

    <!-- DVIR Dialog -->
    <DvirDialog
      v-if="trip"
      v-model="showDvirDialog"
      :trip-id="trip.id"
      :dvir-id="dvirId"
      :initial-form="dvirForm"
      use-member-api
      @saved="handleDvirSaved"
    />
  </div>
</template>

<script setup lang="ts">
import DvirDialog from '@/components/dashboard/dialogs/DvirDialog.vue'
import type { DvirSavedPayload } from '@/components/dashboard/dialogs/DvirDialog.vue'
import { useMemberTrips } from '@/composables/api/core/member/useMemberTrips'
import { useMemberVehicle } from '@/composables/api/core/member/useMemberVehicle'
import { useApiRequestHandler } from '@/composables/api/useApiRequest'
import { useMapbox } from '@/composables/infrastructure/useMapbox'
import { useMapboxStore } from '@/stores/mapbox'
import type { Trip } from '@/types/trip'
import type { Vehicle } from '@/types/vehicle'
import { formatUSD } from '@/utils/currencyFormatters'
import { formatMemberName } from '@/utils/memberFormatters'
import { getMonthShort, getDay, getYear, formatLocalDate as formatDate } from '@/utils/dateFormatters'
import { buildGoogleMapsDirectionsUrl, buildAppleMapsDirectionsUrl } from '@/utils/mapUrlBuilders'

interface DvirReport {
  id: string
  trip_id: string
  tire_status: boolean
  brake_status: boolean
  battery_status: boolean
}

interface ApiResponse<T> {
  success: boolean
  data: T
}

const route = useRoute()
const router = useRouter()
const { fetchMemberTrip } = useMemberTrips()
const { fetchMemberVehicle } = useMemberVehicle()
const { initMap, renderRoute, setStartLocation, setEndLocation, fitBoundsToGeometry, cleanup: cleanupMap } = useMapbox()
const mapboxStore = useMapboxStore()

const trip = ref<Trip | null>(null)
const tripVehicle = ref<Vehicle | null>(null)
const isLoading = ref(false)
const showDvirDialog = ref(false)
const dvirId = ref<string | null>(null)
const dvirForm = ref({
  tire_status: true,
  brake_status: true,
  battery_status: true,
})
const routeMapContainerRef = ref<HTMLElement | null>(null)

onMounted(async () => {
  const tripId = route.params.id as string
  isLoading.value = true
  const { data } = await fetchMemberTrip(tripId)
  trip.value = data

  if (data?.vehicle_id) {
    const [dvirResult, vehicleResult] = await Promise.all([
      fetchMemberDvirReport(tripId),
      fetchMemberVehicle(data.vehicle_id),
    ])
    if (dvirResult.data) {
      dvirId.value = dvirResult.data.id
      dvirForm.value.tire_status = dvirResult.data.tire_status
      dvirForm.value.brake_status = dvirResult.data.brake_status
      dvirForm.value.battery_status = dvirResult.data.battery_status
    }
    tripVehicle.value = vehicleResult.data
  }

  isLoading.value = false

  // Initialize route map if geometry is saved
  await nextTick()
  if (trip.value?.route_geometry && routeMapContainerRef.value) {
    initMap(routeMapContainerRef.value)
    await new Promise<void>((resolve) => {
      if (mapboxStore.map) {
        mapboxStore.map.on('load', () => resolve())
      } else {
        resolve()
      }
    })
    renderRoute(trip.value.route_geometry as { type: string; coordinates: [number, number][] }, '#3b82f6', 5, 'saved-route')
    if (trip.value.start_coords) {
      setStartLocation([trip.value.start_coords.lng, trip.value.start_coords.lat])
    }
    if (trip.value.end_coords) {
      setEndLocation([trip.value.end_coords.lng, trip.value.end_coords.lat])
    }
    fitBoundsToGeometry(trip.value.route_geometry as { coordinates: [number, number][] })
  }
})

onUnmounted(() => {
  cleanupMap()
})

async function fetchMemberDvirReport(tripId: string) {
  const { data, error: fetchError } = await useApiRequestHandler(`/dvir-reports/trip/${tripId}`)
    .core().member()
    .get<ApiResponse<DvirReport | null>>()
  return { data: data?.data ?? null, error: fetchError }
}

function handleDvirSaved(payload: DvirSavedPayload) {
  dvirId.value = payload.id
  dvirForm.value.tire_status = payload.tire_status
  dvirForm.value.brake_status = payload.brake_status
  dvirForm.value.battery_status = payload.battery_status
}

function formatReimbursement(t: Trip) {
  return formatUSD((t.distance_miles * t.reimbursement_rate) / 100)
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.round((seconds % 3600) / 60)
  if (hours > 0) return `${hours} hr ${minutes} min`
  return `${minutes} min`
}

function getScoreColor(score: number): string {
  if (score >= 70) return 'success'
  if (score >= 40) return 'warning'
  return 'error'
}

function openInGoogleMaps() {
  if (!trip.value?.start_coords || !trip.value?.end_coords) return
  const url = buildGoogleMapsDirectionsUrl(
    trip.value.start_coords,
    trip.value.end_coords,
    trip.value.route_geometry?.coordinates ?? undefined,
  )
  window.open(url, '_blank')
}

function openInAppleMaps() {
  if (!trip.value?.start_coords || !trip.value?.end_coords) return
  const url = buildAppleMapsDirectionsUrl(trip.value.start_coords, trip.value.end_coords)
  window.open(url, '_blank')
}
</script>
