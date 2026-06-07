<template>
  <v-dialog v-model="isOpen" max-width="550" persistent scrollable>
    <v-card>
      <v-card-title class="d-flex align-center">
        <v-icon :icon="isEditing ? 'mdi-pencil' : 'mdi-plus-circle'" class="mr-2" color="primary" />
        {{ isEditing ? 'Edit Vehicle' : 'New Vehicle Onboarding' }}
      </v-card-title>

      <v-card-text>
        <!-- Step 1: Vehicle Details Form -->
        <div v-if="!showConfirmation">
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">
            {{
              isEditing
                ? 'Update vehicle information below.'
                : 'Register a new asset into FleetPredict. Enter the vehicle identification details below.'
            }}
          </p>

          <v-form ref="formRef" v-model="isValid" @submit.prevent="handleNext">
            <v-text-field
              v-model="form.vin"
              label="VIN (Vehicle Identification Number)"
              placeholder="e.g., 1HGBH41JXMN109186"
              variant="outlined"
              density="comfortable"
              :rules="[rules.required, rules.vinFormat]"
              :error-messages="vinError"
              :loading="isCheckingVin"
              class="mb-2"
              counter="17"
              maxlength="17"
              @blur="handleVinBlur"
            />

            <v-text-field
              v-model="form.name"
              label="Vehicle Name"
              placeholder="e.g., Company Sedan"
              variant="outlined"
              density="comfortable"
              :rules="[rules.required]"
              class="mb-2"
            />

            <div class="grid grid-cols-2 gap-3">
              <v-text-field
                v-model="form.make"
                label="Make"
                placeholder="e.g., Toyota"
                variant="outlined"
                density="comfortable"
                :rules="[rules.required]"
                class="mb-2"
              />

              <v-text-field
                v-model="form.model"
                label="Model"
                placeholder="e.g., Camry"
                variant="outlined"
                density="comfortable"
                :rules="[rules.required]"
                class="mb-2"
              />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <v-text-field
                v-model.number="form.year"
                label="Year"
                type="number"
                variant="outlined"
                density="comfortable"
                :rules="[rules.required, rules.validYear]"
                class="mb-2"
              />

              <v-text-field
                v-model="form.license_plate"
                label="License Plate"
                variant="outlined"
                density="comfortable"
                :rules="[rules.required]"
                class="mb-2"
              />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <v-text-field
                v-model.number="form.current_mileage"
                label="Current Mileage"
                type="number"
                min="0"
                variant="outlined"
                density="comfortable"
                class="mb-2"
              />

              <v-text-field
                v-model.number="form.mpg"
                label="MPG (Miles Per Gallon)"
                type="number"
                min="0"
                max="200"
                placeholder="e.g., 30"
                variant="outlined"
                density="comfortable"
                class="mb-2"
              />
            </div>

            <v-select
              v-model="form.status"
              :items="statusOptions"
              label="Status"
              variant="outlined"
              density="comfortable"
              class="mb-2"
            />
          </v-form>
        </div>

        <!-- Step 2: Confirmation -->
        <div v-else>
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">Please confirm the vehicle details before saving.</p>

          <v-card variant="outlined" class="mb-4">
            <v-list density="compact" class="pa-0">
              <v-list-item>
                <template #prepend>
                  <v-icon icon="mdi-card-account-details" color="primary" size="20" class="mr-3" />
                </template>
                <v-list-item-title class="text-sm font-semibold">VIN</v-list-item-title>
                <v-list-item-subtitle class="font-mono">{{ form.vin }}</v-list-item-subtitle>
              </v-list-item>

              <v-divider />

              <v-list-item>
                <template #prepend>
                  <v-icon icon="mdi-car" color="primary" size="20" class="mr-3" />
                </template>
                <v-list-item-title class="text-sm font-semibold">Vehicle</v-list-item-title>
                <v-list-item-subtitle
                  >{{ form.name }} &mdash; {{ form.year }} {{ form.make }} {{ form.model }}</v-list-item-subtitle
                >
              </v-list-item>

              <v-divider />

              <v-list-item>
                <template #prepend>
                  <v-icon icon="mdi-card-text" color="primary" size="20" class="mr-3" />
                </template>
                <v-list-item-title class="text-sm font-semibold">License Plate</v-list-item-title>
                <v-list-item-subtitle>{{ form.license_plate }}</v-list-item-subtitle>
              </v-list-item>

              <v-divider />

              <v-list-item>
                <template #prepend>
                  <v-icon icon="mdi-speedometer" color="primary" size="20" class="mr-3" />
                </template>
                <v-list-item-title class="text-sm font-semibold">Mileage</v-list-item-title>
                <v-list-item-subtitle>{{ (form.current_mileage || 0).toLocaleString() }} mi</v-list-item-subtitle>
              </v-list-item>

              <v-divider />

              <v-list-item>
                <template #prepend>
                  <v-icon icon="mdi-gas-station" color="primary" size="20" class="mr-3" />
                </template>
                <v-list-item-title class="text-sm font-semibold">MPG</v-list-item-title>
                <v-list-item-subtitle>{{ form.mpg ? `${form.mpg} mpg` : 'Not set' }}</v-list-item-subtitle>
              </v-list-item>

              <v-divider />

              <v-list-item>
                <template #prepend>
                  <v-icon icon="mdi-flag" color="primary" size="20" class="mr-3" />
                </template>
                <v-list-item-title class="text-sm font-semibold">Status</v-list-item-title>
                <v-list-item-subtitle>{{ formatStatus(form.status || 'available') }}</v-list-item-subtitle>
              </v-list-item>
            </v-list>
          </v-card>
        </div>
      </v-card-text>

      <v-card-actions class="pa-4 pt-0">
        <v-spacer />
        <v-btn variant="text" class="text-none" :disabled="isSubmitting" @click="handleClose"> Cancel </v-btn>

        <!-- Step 1 buttons -->
        <template v-if="!showConfirmation">
          <v-btn
            v-if="!isEditing"
            color="primary"
            variant="flat"
            class="text-none"
            :disabled="!isValid || !!vinError || isCheckingVin"
            @click="handleNext"
          >
            Review &amp; Confirm
          </v-btn>
          <v-btn
            v-else
            color="primary"
            variant="flat"
            class="text-none"
            :loading="isSubmitting"
            :disabled="!isValid || !!vinError || isCheckingVin"
            @click="handleSubmit"
          >
            Update
          </v-btn>
        </template>

        <!-- Step 2 buttons -->
        <template v-else>
          <v-btn variant="tonal" class="text-none" :disabled="isSubmitting" @click="showConfirmation = false">
            Back
          </v-btn>
          <v-btn color="primary" variant="flat" class="text-none" :loading="isSubmitting" @click="handleSubmit">
            Confirm &amp; Save
          </v-btn>
        </template>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import type { Vehicle, VehicleInput, VehicleStatus } from '@/types/vehicle'
import { formatStatus } from '@/utils/vehicleFormatters'
import { useVehicles } from '@/composables/api/core/organization/useVehicles'

const props = defineProps<{
  modelValue: boolean
  vehicle?: Vehicle
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: [data: VehicleInput]
}>()

const { checkVinUnique } = useVehicles()

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const isEditing = computed(() => !!props.vehicle)

const formRef = ref()
const isValid = ref(false)
const isSubmitting = ref(false)
const showConfirmation = ref(false)
const vinError = ref('')
const isCheckingVin = ref(false)

const statusOptions: { title: string; value: VehicleStatus }[] = [
  { title: 'Available', value: 'available' },
  { title: 'In Use', value: 'in_use' },
  { title: 'Maintenance', value: 'maintenance' },
  { title: 'Retired', value: 'retired' },
]

const defaultForm = (): VehicleInput => ({
  name: '',
  make: '',
  model: '',
  year: new Date().getFullYear(),
  license_plate: '',
  vin: '',
  status: 'available',
  current_mileage: 0,
  mpg: undefined,
})

const form = ref<VehicleInput>(defaultForm())

const rules = {
  required: (v: string | number) => !!v || v === 0 || 'Required',
  validYear: (v: number) => (v >= 1900 && v <= new Date().getFullYear() + 1) || 'Invalid year',
  vinFormat: (v: string) => {
    if (!v) return 'VIN is required'
    if (v.length !== 17) return 'VIN must be exactly 17 characters'
    if (!/^[A-HJ-NPR-Z0-9]{17}$/i.test(v)) return 'VIN contains invalid characters (I, O, Q not allowed)'
    return true
  },
}

async function handleVinBlur() {
  const vin = form.value.vin?.trim().toUpperCase()
  if (!vin || vin.length !== 17) {
    vinError.value = ''
    return
  }

  isCheckingVin.value = true
  vinError.value = ''

  const { unique, error } = await checkVinUnique(vin, props.vehicle?.id)
  isCheckingVin.value = false

  if (error) {
    vinError.value = 'Unable to verify VIN uniqueness'
  } else if (!unique) {
    vinError.value = 'This VIN already exists in the system. Each vehicle must have a unique VIN.'
  }
}

watch(
  () => props.vehicle,
  (vehicle) => {
    if (vehicle) {
      form.value = {
        name: vehicle.name,
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        license_plate: vehicle.license_plate,
        vin: vehicle.vin || '',
        status: vehicle.status,
        current_mileage: vehicle.current_mileage,
        mpg: vehicle.mpg ?? undefined,
      }
    } else {
      form.value = defaultForm()
    }
  },
  { immediate: true },
)

watch(isOpen, (open) => {
  if (open && !props.vehicle) {
    form.value = defaultForm()
    formRef.value?.resetValidation()
    showConfirmation.value = false
    vinError.value = ''
  }
})

function handleClose() {
  if (props.vehicle) {
    form.value = {
      name: props.vehicle.name,
      make: props.vehicle.make,
      model: props.vehicle.model,
      year: props.vehicle.year,
      license_plate: props.vehicle.license_plate,
      vin: props.vehicle.vin || '',
      status: props.vehicle.status,
      current_mileage: props.vehicle.current_mileage,
      mpg: props.vehicle.mpg ?? undefined,
    }
  } else {
    form.value = defaultForm()
  }
  formRef.value?.resetValidation()
  showConfirmation.value = false
  vinError.value = ''
  isOpen.value = false
}

async function handleNext() {
  const { valid } = await formRef.value?.validate()
  if (!valid || vinError.value) return

  // Normalize VIN to uppercase
  form.value.vin = form.value.vin?.trim().toUpperCase()

  // Run VIN uniqueness check before proceeding
  if (form.value.vin) {
    isCheckingVin.value = true
    const { unique, error } = await checkVinUnique(form.value.vin, props.vehicle?.id)
    isCheckingVin.value = false

    if (error) {
      vinError.value = 'Unable to verify VIN uniqueness'
      return
    }
    if (!unique) {
      vinError.value = 'This VIN already exists in the system. Each vehicle must have a unique VIN.'
      return
    }
  }

  showConfirmation.value = true
}

async function handleSubmit() {
  if (!showConfirmation.value && !isEditing.value) {
    await handleNext()
    return
  }

  if (isEditing.value) {
    const { valid } = await formRef.value?.validate()
    if (!valid || vinError.value) return
    form.value.vin = form.value.vin?.trim().toUpperCase()
  }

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
