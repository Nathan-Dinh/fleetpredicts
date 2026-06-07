<template>
  <v-dialog v-model="isOpen" max-width="900" persistent scrollable>
    <v-card>
      <v-card-title class="d-flex align-center">
        <v-icon icon="mdi-plus-circle" class="mr-2" color="primary" />
        Log New Trip
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-0!">
        <v-stepper v-model="currentStep" :items="stepItems" flat bg-color="transparent" alt-labels hide-actions>
          <template #item.1>
            <TripRouteStep
              ref="routeStepRef"
              v-model:start-location="form.start_location"
              v-model:end-location="form.end_location"
              v-model:departure-date-time="form.departure_datetime"
              v-model:vehicle-id="form.vehicle_id"
              v-model:driver-id="form.driver_id"
              :search-fn="searchLocations"
              :route-alternatives="mapboxStore.routeAlternatives"
              :optimizing="optimizing"
              :route-error="mapboxStore.routeError"
              :vehicle-options="vehicleOptions"
              :members="members"
              @start-selected="onStartLocationSelected"
              @end-selected="onEndLocationSelected"
              @start-cleared="onStartLocationCleared"
              @end-cleared="onEndLocationCleared"
              @calculate-routes="handleCalculateRoutes"
              @prefill-demo="handlePrefillDemo"
            />
          </template>

          <template #item.2>
            <TripDetailsStep
              ref="detailsStepRef"
              v-model:date="form.date"
              v-model:purpose="form.purpose"
              v-model:notes="form.notes"
              v-model:valid="detailsStepValid"
            />
          </template>

          <template #item.3>
            <TripReviewStep
              :form="form"
              :distance-miles="form.distance_miles"
              :vehicle-name="selectedVehicleName"
              :driver-name="selectedDriverName"
              :estimated-reimbursement="estimatedReimbursement"
              :route-duration-seconds="form.route_duration_seconds"
              :traffic-score="form.traffic_score"
              :weather-conditions="form.weather_conditions"
              :fuel-cost-estimate="form.fuel_cost_estimate"
            />
          </template>
        </v-stepper>
      </v-card-text>

      <v-divider />

      <v-card-actions class="px-6 py-4">
        <v-spacer />
        <template v-if="currentStep === 1">
          <v-btn variant="text" class="text-none" @click="close()">Cancel</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            class="text-none shadow-lg! shadow-blue-500/25!"
            append-icon="mdi-arrow-right"
            :disabled="!canProceedFromRoute"
            @click="currentStep = 2"
          >
            Next
          </v-btn>
        </template>

        <template v-else-if="currentStep === 2">
          <v-btn variant="tonal" class="text-none" @click="currentStep = 1">Back</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            class="text-none shadow-lg! shadow-blue-500/25!"
            append-icon="mdi-arrow-right"
            :disabled="!detailsStepValid"
            @click="handleDetailsNext"
          >
            Next
          </v-btn>
        </template>

        <template v-else-if="currentStep === 3">
          <v-btn variant="tonal" class="text-none" :disabled="isSubmitting" @click="currentStep = 2">Back</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            class="text-none shadow-lg! shadow-blue-500/25!"
            :loading="isSubmitting"
            @click="handleSubmit"
          >
            Log Trip
          </v-btn>
        </template>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import type { TripFormData } from '@/types/trip'
import type { LocationSelection } from '@/types/mapbox'
import { useTrips } from '@/composables/api/core/organization/useTrips'
import { useRouteOptimization } from '@/composables/api/core/organization/useRouteOptimization'
import { useVehicles } from '@/composables/api/core/organization/useVehicles'
import { useOrganization } from '@/composables/api/core/organization/useOrganization'
import { useNotification } from '@/composables/infrastructure/useNotification'
import { useMapbox } from '@/composables/infrastructure/useMapbox'
import { useMapboxStore } from '@/stores/mapbox'
import { useVehiclesStore } from '@/stores/vehicles'
import { storeToRefs } from 'pinia'
import TripRouteStep from '@/components/dashboard/trip/TripRouteStep.vue'
import TripDetailsStep from '@/components/dashboard/trip/TripDetailsStep.vue'
import TripReviewStep from '@/components/dashboard/trip/TripReviewStep.vue'
import { formatUSD } from '@/utils/currencyFormatters'
import { formatMemberName } from '@/utils/memberFormatters'
import { formatVehicleName } from '@/utils/vehicleFormatters'

const STEP_ITEMS = [
  { title: 'Route', value: 1 },
  { title: 'Trip Details', value: 2 },
  { title: 'Review', value: 3 },
]
const DEFAULT_REIMBURSEMENT_RATE_CENTS = 67

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  created: [tripId: string]
}>()

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const { createTrip } = useTrips()
const { optimizeRoute } = useRouteOptimization()
const { fetchVehicles } = useVehicles()
const { fetchMembers } = useOrganization()
const vehiclesStore = useVehiclesStore()
const { vehicles } = storeToRefs(vehiclesStore)
const notification = useNotification()

const members = ref<{ id: string; first_name: string | null; last_name: string | null; email: string }[]>([])
const mapboxStore = useMapboxStore()
const { searchLocations, initMap, setStartLocation, setEndLocation, clearStartLocation, clearEndLocation, renderRouteAlternatives, highlightRoute, clearRoutes, cleanup } =
  useMapbox()

const currentStep = ref(1)
const stepItems = STEP_ITEMS

const routeStepRef = ref<InstanceType<typeof TripRouteStep>>()
const detailsStepRef = ref<InstanceType<typeof TripDetailsStep>>()
const detailsStepValid = ref(false)
const isSubmitting = ref(false)
const optimizing = ref(false)

const canProceedFromRoute = computed(() => mapboxStore.routeAlternatives.length > 0)

function createDefaultDeparture() {
  const now = new Date()
  return `${now.toISOString().split('T')[0]}T${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

function createDefaultForm(): TripFormData {
  return {
    date: new Date().toISOString().split('T')[0] as string,
    purpose: '',
    distance_miles: 0,
    vehicle_id: null,
    driver_id: null,
    start_location: '',
    end_location: '',
    notes: '',
    start_coords: null,
    end_coords: null,
    route_geometry: null,
    route_duration_seconds: null,
    weather_conditions: null,
    fuel_cost_estimate: null,
    traffic_score: null,
    departure_datetime: createDefaultDeparture(),
  }
}

const form = ref<TripFormData>(createDefaultForm())

const vehicleOptions = computed(() =>
  vehicles.value.map((v) => ({ id: v.id, name: formatVehicleName(v) })),
)

const selectedVehicleName = computed(() => {
  if (!form.value.vehicle_id) return null
  const vehicle = vehicles.value.find((v) => v.id === form.value.vehicle_id)
  return vehicle ? formatVehicleName(vehicle) : null
})

const selectedDriverName = computed(() => {
  if (!form.value.driver_id) return null
  const member = members.value.find((m) => m.id === form.value.driver_id)
  return member ? formatMemberName(member) : null
})

const estimatedReimbursement = computed(() =>
  formatUSD((form.value.distance_miles * DEFAULT_REIMBURSEMENT_RATE_CENTS) / 100),
)

// Init map when route step mounts and dialog is open
watch(
  () => isOpen.value && routeStepRef.value?.mapContainerRef,
  (container) => {
    if (container && !mapboxStore.map) {
      nextTick(() => {
        initMap(container as HTMLElement)
        // Resize map after dialog transition completes
        setTimeout(() => mapboxStore.map?.resize(), 300)
      })
    }
  },
)

// Handle dialog open/close
watch(isOpen, async (open) => {
  if (open) {
    // Reset state
    form.value = createDefaultForm()
    currentStep.value = 1
    optimizing.value = false
    isSubmitting.value = false
    mapboxStore.routeAlternatives = []
    mapboxStore.selectedRouteIndex = null
    mapboxStore.routeError = null

    // Fetch data
    const [, membersResult] = await Promise.all([fetchVehicles(), fetchMembers()])
    if (vehiclesStore.error) {
      notification.error(`Failed to load vehicles: ${vehiclesStore.error}`)
    }
    if (membersResult.error) {
      notification.error(`Failed to load drivers: ${membersResult.error.message}`)
    } else if (membersResult.data) {
      members.value = membersResult.data
    }
  } else {
    // Cleanup map and reset route state
    cleanup()
    mapboxStore.routeAlternatives = []
    mapboxStore.selectedRouteIndex = null
    mapboxStore.routeError = null
  }
})

onUnmounted(() => {
  cleanup()
})

function handlePrefillDemo() {
  const startCoords: [number, number] = [-79.3832, 43.6532]
  const endCoords: [number, number] = [-79.4163, 43.7678]

  form.value.start_location = '401 Bay St, Toronto, ON M5H 2Y4'
  form.value.end_location = '5100 Yonge St, North York, ON M2N 5V7'
  form.value.start_coords = { lng: startCoords[0], lat: startCoords[1] }
  form.value.end_coords = { lng: endCoords[0], lat: endCoords[1] }
  form.value.departure_datetime = createDefaultDeparture()

  setStartLocation(startCoords)
  setEndLocation(endCoords)
  resetRouteSelection()
}

function onStartLocationSelected(location: LocationSelection) {
  form.value.start_location = location.placeName
  form.value.start_coords = { lng: location.coordinates[0], lat: location.coordinates[1] }
  setStartLocation(location.coordinates)
  resetRouteSelection()
}

function onEndLocationSelected(location: LocationSelection) {
  form.value.end_location = location.placeName
  form.value.end_coords = { lng: location.coordinates[0], lat: location.coordinates[1] }
  setEndLocation(location.coordinates)
  resetRouteSelection()
}

function onStartLocationCleared() {
  form.value.start_location = ''
  form.value.start_coords = null
  clearStartLocation()
  resetRouteSelection()
}

function onEndLocationCleared() {
  form.value.end_location = ''
  form.value.end_coords = null
  clearEndLocation()
  resetRouteSelection()
}

function resetRouteSelection() {
  mapboxStore.routeAlternatives = []
  mapboxStore.selectedRouteIndex = null
  mapboxStore.routeError = null
  form.value.distance_miles = 0
  form.value.route_geometry = null
  form.value.route_duration_seconds = null
  form.value.weather_conditions = null
  form.value.fuel_cost_estimate = null
  form.value.traffic_score = null
  clearRoutes()
}

async function handleCalculateRoutes() {
  if (!mapboxStore.startCoords || !mapboxStore.endCoords) return

  optimizing.value = true
  mapboxStore.routeError = null
  mapboxStore.routeAlternatives = []
  mapboxStore.selectedRouteIndex = null

  const { data, error } = await optimizeRoute({
    start_coords: { lng: mapboxStore.startCoords[0], lat: mapboxStore.startCoords[1] },
    end_coords: { lng: mapboxStore.endCoords[0], lat: mapboxStore.endCoords[1] },
    departure_datetime: form.value.departure_datetime || new Date().toISOString(),
    vehicle_id: form.value.vehicle_id || undefined,
  })

  optimizing.value = false

  if (error) {
    mapboxStore.routeError = 'Failed to calculate routes: ' + error.message
    return
  }

  if (!data || data.alternatives.length === 0) {
    mapboxStore.routeError = 'No routes found between these locations.'
    return
  }

  mapboxStore.routeAlternatives = data.alternatives
  renderRouteAlternatives(data.alternatives)

  // Auto-select the best route (first alternative, highest composite score)
  onRouteSelected(0)
}

function onRouteSelected(index: number) {
  mapboxStore.selectedRouteIndex = index
  const route = mapboxStore.routeAlternatives[index]
  if (!route) return

  form.value.distance_miles = route.distance_miles
  form.value.route_geometry = route.geometry as { type: string; coordinates: [number, number][] }
  form.value.route_duration_seconds = route.duration_seconds
  form.value.weather_conditions = route.weather_conditions
  form.value.fuel_cost_estimate = route.fuel_cost_estimate
  form.value.traffic_score = route.traffic_score

  highlightRoute(index)
}

async function handleDetailsNext() {
  const valid = await detailsStepRef.value?.validate()
  if (valid) {
    currentStep.value = 3
  }
}

async function handleSubmit() {
  if (form.value.distance_miles <= 0) {
    notification.error('Route distance is missing. Please go back and select a route.')
    return
  }

  isSubmitting.value = true
  const { data, error } = await createTrip({ ...form.value })
  isSubmitting.value = false

  if (error) {
    notification.error('Failed to log trip: ' + error.message)
  } else {
    notification.success('Trip logged successfully!')
    emit('created', data!.id)
    close()
  }
}

function setSubmitting(value: boolean) {
  isSubmitting.value = value
}

function close() {
  isOpen.value = false
}

defineExpose({ setSubmitting, close })
</script>
