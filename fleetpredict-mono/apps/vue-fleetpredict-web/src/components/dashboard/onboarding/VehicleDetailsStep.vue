<template>
  <v-form ref="formRef" v-model="isValid" @submit.prevent="$emit('next')">
    <div class="flex items-center justify-between mb-4">
      <p class="text-sm text-gray-500 dark:text-gray-400 m-0!">Enter the vehicle identification details below.</p>
      <v-btn
        variant="tonal"
        size="small"
        prepend-icon="mdi-auto-fix"
        class="text-none! shrink-0! ml-3!"
        rounded="sm"
        @click="prefillDemo"
      >
        Prefill Demo
      </v-btn>
    </div>

    <VinInput v-model="form.vin" :error-messages="vinError" :loading="isCheckingVin" @blur="handleVinBlur" />

    <VehicleNameInput v-model="form.name" />

    <div class="grid grid-cols-2 gap-3">
      <MakeInput v-model="form.make" />
      <ModelInput v-model="form.model" />
    </div>

    <div class="grid grid-cols-2 gap-3">
      <YearInput v-model="form.year" />
      <LicensePlateInput v-model="form.license_plate" />
    </div>

    <div class="grid grid-cols-2 gap-3">
      <MileageInput v-model="form.current_mileage" />
      <StatusSelect v-model="form.status" />
    </div>

    <CheckEngineLightsSection v-model="form.check_engine_lights" />

    <div class="flex items-center justify-end gap-3 pt-4">
      <v-btn variant="text" class="text-none" @click="$emit('cancel')"> Cancel </v-btn>
      <v-btn
        color="primary"
        variant="flat"
        class="text-none shadow-lg! shadow-blue-500/25!"
        :disabled="!isValid || !!vinError || isCheckingVin"
        @click="$emit('next')"
      >
        Review &amp; Confirm
      </v-btn>
    </div>
  </v-form>
</template>

<script setup lang="ts">
import type { VehicleInput } from '@/types/vehicle'
import { useVehicles } from '@/composables/api/core/organization/useVehicles'
import VinInput from '@/components/inputs/VinInput.vue'
import VehicleNameInput from '@/components/inputs/VehicleNameInput.vue'
import MakeInput from '@/components/inputs/MakeInput.vue'
import ModelInput from '@/components/inputs/ModelInput.vue'
import YearInput from '@/components/inputs/YearInput.vue'
import LicensePlateInput from '@/components/inputs/LicensePlateInput.vue'
import MileageInput from '@/components/inputs/MileageInput.vue'
import StatusSelect from '@/components/inputs/StatusSelect.vue'
import CheckEngineLightsSection from '@/components/dashboard/onboarding/CheckEngineLightsSection.vue'

const { checkVinUnique } = useVehicles()

const form = defineModel<VehicleInput>('form', { required: true })

defineEmits<{
  next: []
  cancel: []
}>()

const formRef = ref()
const isValid = ref(false)
const vinError = ref('')
const isCheckingVin = ref(false)

function prefillDemo() {
  form.value = {
    name: 'Fleet Van - Unit 03',
    vin: '1HGCM82633A123456',
    make: 'Ford',
    model: 'Transit',
    year: 2021,
    license_plate: 'BXRT 492',
    status: 'available',
    current_mileage: 42750,
    check_engine_lights: [{ name: 'Oil Pressure', severity: 'amber' }],
  }
  formRef.value?.resetValidation()
  vinError.value = ''
}

async function handleVinBlur() {
  const vin = form.value.vin?.trim().toUpperCase()
  if (!vin || vin.length !== 17) {
    vinError.value = ''
    return
  }

  isCheckingVin.value = true
  vinError.value = ''

  const { unique, error } = await checkVinUnique(vin)
  isCheckingVin.value = false

  if (error) {
    vinError.value = 'Unable to verify VIN uniqueness'
  } else if (!unique) {
    vinError.value = 'This VIN already exists in the system. Each vehicle must have a unique VIN.'
  }
}

async function validate() {
  const { valid } = await formRef.value?.validate()
  if (!valid || vinError.value) return false

  form.value.vin = form.value.vin?.trim().toUpperCase()

  if (form.value.vin) {
    isCheckingVin.value = true
    const { unique, error } = await checkVinUnique(form.value.vin)
    isCheckingVin.value = false

    if (error) {
      vinError.value = 'Unable to verify VIN uniqueness'
      return false
    }
    if (!unique) {
      vinError.value = 'This VIN already exists in the system. Each vehicle must have a unique VIN.'
      return false
    }
  }

  return true
}

function resetValidation() {
  formRef.value?.resetValidation()
  vinError.value = ''
}

defineExpose({ validate, resetValidation })
</script>
