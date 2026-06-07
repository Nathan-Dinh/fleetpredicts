<template>
  <v-dialog v-model="isOpen" max-width="700" persistent scrollable>
    <v-card>
      <v-card-title class="d-flex align-center">
        <v-icon icon="mdi-car" class="mr-2" color="primary" />
        Onboard Vehicle
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-0!">
        <v-stepper v-model="currentStep" :items="stepItems" flat bg-color="transparent" alt-labels hide-actions>
          <template #item.1>
            <VehicleDetailsStep
              ref="detailsStepRef"
              v-model:form="form"
              @next="handleNext"
              @cancel="close()"
            />
          </template>

          <template #item.2>
            <VehicleReviewStep
              :form="form"
              :is-submitting="isSubmitting"
              @back="currentStep = 1"
              @submit="handleSubmit"
            />
          </template>
        </v-stepper>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import type { VehicleInput } from '@/types/vehicle'
import { useVehicles } from '@/composables/api/core/organization/useVehicles'
import { useNotification } from '@/composables/infrastructure/useNotification'
import VehicleDetailsStep from '@/components/dashboard/onboarding/VehicleDetailsStep.vue'
import VehicleReviewStep from '@/components/dashboard/onboarding/VehicleReviewStep.vue'

const STEP_ITEMS = [
  { title: 'Vehicle Details', value: 1 },
  { title: 'Review', value: 2 },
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
})

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  created: []
}>()

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const { createVehicle } = useVehicles()
const notification = useNotification()

const currentStep = ref(1)
const stepItems = STEP_ITEMS

const detailsStepRef = ref<InstanceType<typeof VehicleDetailsStep>>()
const isSubmitting = ref(false)

const form = ref<VehicleInput>(defaultForm())

// Reset state when dialog opens
watch(isOpen, (open) => {
  if (open) {
    form.value = defaultForm()
    currentStep.value = 1
    isSubmitting.value = false
    detailsStepRef.value?.resetValidation()
  }
})

async function handleNext() {
  const valid = await detailsStepRef.value?.validate()
  if (!valid) return
  currentStep.value = 2
}

async function handleSubmit() {
  isSubmitting.value = true
  const { error } = await createVehicle({ ...form.value })
  isSubmitting.value = false

  if (error) {
    notification.error('Failed to create vehicle: ' + error.message)
  } else {
    notification.success('Vehicle added successfully!')
    emit('created')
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
