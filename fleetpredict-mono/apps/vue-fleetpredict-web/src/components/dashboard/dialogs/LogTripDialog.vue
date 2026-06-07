<template>
  <v-dialog v-model="isOpen" max-width="500" persistent scrollable>
    <v-card>
      <v-card-title class="d-flex align-center">
        <v-icon :icon="isEditing ? 'mdi-pencil' : 'mdi-plus-circle'" class="mr-2" color="primary" />
        {{ isEditing ? 'Edit Trip' : 'Log New Trip' }}
      </v-card-title>

      <v-card-text>
        <v-form ref="formRef" v-model="isValid" @submit.prevent="handleSubmit">
          <v-text-field
            v-model="form.date"
            label="Date"
            type="date"
            variant="outlined"
            density="comfortable"
            :rules="[rules.required]"
            class="mb-2"
          />

          <v-text-field
            v-model="form.purpose"
            label="Purpose"
            placeholder="e.g., Client meeting, Office visit"
            variant="outlined"
            density="comfortable"
            :rules="[rules.required]"
            class="mb-2"
          />

          <v-text-field
            v-model.number="form.distance_miles"
            label="Distance (miles)"
            type="number"
            step="0.1"
            min="0"
            variant="outlined"
            density="comfortable"
            :rules="[rules.required, rules.positiveNumber]"
            class="mb-2"
          />

          <v-select
            v-model="form.vehicle_id"
            :items="vehicleOptions"
            item-title="name"
            item-value="id"
            label="Vehicle (optional)"
            variant="outlined"
            density="comfortable"
            clearable
            class="mb-2"
          />

          <DriverSelect v-model="form.driver_id" :members="members" class="mb-2" />

          <!-- Location section -->
          <div class="mb-2 rounded border border-slate-200 dark:border-slate-700 p-3">
            <div v-if="form.start_location || form.end_location" class="flex flex-col gap-1 mb-2 text-sm">
              <div v-if="form.start_location" class="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <v-icon icon="mdi-map-marker" size="14" color="green" />
                <span class="truncate">{{ form.start_location }}</span>
              </div>
              <div v-if="form.end_location" class="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <v-icon icon="mdi-map-marker-check" size="14" color="red" />
                <span class="truncate">{{ form.end_location }}</span>
              </div>
            </div>
            <v-btn
              variant="tonal"
              prepend-icon="mdi-map-marker-path"
              class="text-none w-full"
              size="small"
              @click="showLocationDialog = true"
            >
              {{ form.start_location || form.end_location ? 'Update Trip Location' : 'Set Trip Location' }}
            </v-btn>
          </div>

          <v-textarea v-model="form.notes" label="Notes (optional)" variant="outlined" density="comfortable" rows="2" />

          <v-alert
            v-if="form.distance_miles && form.distance_miles > 0"
            type="info"
            variant="tonal"
            density="compact"
            class="mt-3"
          >
            Estimated reimbursement: <strong>{{ estimatedReimbursement }}</strong>
          </v-alert>
        </v-form>
      </v-card-text>

      <v-card-actions class="pa-4 pt-0">
        <v-spacer />
        <v-btn variant="text" class="text-none" :disabled="isSubmitting" @click="handleClose"> Cancel </v-btn>
        <v-btn
          color="primary"
          variant="flat"
          class="text-none"
          :loading="isSubmitting"
          :disabled="!isValid"
          @click="handleSubmit"
        >
          {{ isEditing ? 'Update Trip' : 'Log Trip' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <TripLocationDialog v-model="showLocationDialog" @confirm="onLocationConfirmed" />
</template>

<script setup lang="ts">
import type { Trip, TripInput, TripFormData } from '@/types/trip'
import { useOrganization } from '@/composables/api/core/organization/useOrganization'
import { useVehicles } from '@/composables/api/core/organization/useVehicles'
import { useVehiclesStore } from '@/stores/vehicles'
import { useNotification } from '@/composables/infrastructure/useNotification'
import { storeToRefs } from 'pinia'
import DriverSelect from '@/components/inputs/DriverSelect.vue'
import TripLocationDialog from '@/components/dashboard/dialogs/TripLocationDialog.vue'
import { formatUSD } from '@/utils/currencyFormatters'
import { formatVehicleName } from '@/utils/vehicleFormatters'

const props = defineProps<{
  modelValue: boolean
  trip?: Trip
}>()

const isEditing = computed(() => !!props.trip)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: [data: TripInput]
}>()

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const { fetchMembers } = useOrganization()
const notification = useNotification()
const members = ref<{ id: string; first_name: string | null; last_name: string | null; email: string }[]>([])

onMounted(async () => {
  const { data, error } = await fetchMembers()
  if (error) {
    notification.error(`Failed to load drivers: ${error.message}`)
  } else if (data) {
    members.value = data
  }
})

const formRef = ref()
const isValid = ref(false)
const isSubmitting = ref(false)
const showLocationDialog = ref(false)

function onLocationConfirmed(payload: { startLocation: string; endLocation: string; distanceMiles: number }) {
  form.value.start_location = payload.startLocation
  form.value.end_location = payload.endLocation
  form.value.distance_miles = payload.distanceMiles
}

const ROUTE_DEFAULTS = {
  start_coords: null,
  end_coords: null,
  route_geometry: null,
  route_duration_seconds: null,
  weather_conditions: null,
  fuel_cost_estimate: null,
  traffic_score: null,
  departure_datetime: '',
} as const

const form = ref<TripFormData>({
  date: new Date().toISOString().split('T')[0] as string,
  purpose: '',
  distance_miles: 0,
  vehicle_id: null,
  driver_id: null,
  start_location: '',
  end_location: '',
  notes: '',
  ...ROUTE_DEFAULTS,
})

const rules = {
  required: (v: string | number) => !!v || v === 0 || 'Required',
  positiveNumber: (v: number) => v > 0 || 'Must be greater than 0',
}

const { fetchVehicles } = useVehicles()
const { vehicles } = storeToRefs(useVehiclesStore())
const vehicleOptions = computed(() => vehicles.value.map((v) => ({ id: v.id, name: formatVehicleName(v) })))

watch(
  () => props.trip,
  (trip) => {
    if (trip) {
      form.value = {
        date: trip.date,
        purpose: trip.purpose,
        distance_miles: trip.distance_miles,
        vehicle_id: trip.vehicle_id,
        driver_id: trip.driver_id,
        start_location: trip.start_location || '',
        end_location: trip.end_location || '',
        notes: trip.notes || '',
        start_coords: trip.start_coords,
        end_coords: trip.end_coords,
        route_geometry: trip.route_geometry,
        route_duration_seconds: trip.route_duration_seconds,
        weather_conditions: trip.weather_conditions,
        fuel_cost_estimate: trip.fuel_cost_estimate,
        traffic_score: trip.traffic_score,
        departure_datetime: trip.departure_datetime || '',
      }
    }
  },
  { immediate: true },
)

watch(isOpen, async (open) => {
  if (open) {
    await fetchVehicles()
    if (!props.trip) resetForm()
  }
})

const estimatedReimbursement = computed(() => formatUSD((form.value.distance_miles * 67) / 100))

function resetForm() {
  form.value = {
    date: new Date().toISOString().split('T')[0] as string,
    purpose: '',
    distance_miles: 0,
    vehicle_id: null,
    driver_id: null,
    start_location: '',
    end_location: '',
    notes: '',
    ...ROUTE_DEFAULTS,
  }
  formRef.value?.resetValidation()
}

function handleClose() {
  if (isEditing.value && props.trip) {
    form.value = {
      date: props.trip.date,
      purpose: props.trip.purpose,
      distance_miles: props.trip.distance_miles,
      vehicle_id: props.trip.vehicle_id,
      driver_id: props.trip.driver_id,
      start_location: props.trip.start_location || '',
      end_location: props.trip.end_location || '',
      notes: props.trip.notes || '',
      start_coords: props.trip.start_coords,
      end_coords: props.trip.end_coords,
      route_geometry: props.trip.route_geometry,
      route_duration_seconds: props.trip.route_duration_seconds,
      weather_conditions: props.trip.weather_conditions,
      fuel_cost_estimate: props.trip.fuel_cost_estimate,
      traffic_score: props.trip.traffic_score,
      departure_datetime: props.trip.departure_datetime || '',
    }
  } else {
    resetForm()
  }
  isOpen.value = false
}

async function handleSubmit() {
  const { valid } = await formRef.value?.validate()
  if (!valid) return

  isSubmitting.value = true
  emit('submit', { ...form.value })
}

function setSubmitting(value: boolean) {
  isSubmitting.value = value
}

function close() {
  handleClose()
}

defineExpose({ setSubmitting, close })
</script>
