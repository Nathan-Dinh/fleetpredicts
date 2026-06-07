<template>
  <v-dialog v-model="isOpen" max-width="500" persistent scrollable>
    <v-card>
      <v-card-title class="d-flex align-center">
        <v-icon :icon="isEditing ? 'mdi-pencil' : 'mdi-clipboard-plus'" class="mr-2" color="primary" />
        {{ isEditing ? 'Edit Maintenance Record' : 'Log Maintenance Record' }}
      </v-card-title>

      <v-card-text>
        <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">
          {{
            isEditing
              ? 'Update the details for this maintenance record.'
              : 'Record a completed maintenance service for this vehicle.'
          }}
        </p>

        <v-form ref="formRef" v-model="isValid" @submit.prevent="handleSubmit">
          <v-select
            v-model="form.maintenance_type_id"
            :items="maintenanceTypes"
            item-title="name"
            item-value="id"
            label="Maintenance Type"
            variant="outlined"
            density="comfortable"
            :loading="isLoadingTypes"
            :rules="[rules.required]"
            class="mb-2"
          />

          <v-text-field
            v-model="form.service_date"
            label="Service Date"
            type="date"
            variant="outlined"
            density="comfortable"
            :rules="[rules.required]"
            class="mb-2"
          />

          <v-text-field
            v-model.number="form.mileage_at_service"
            label="Mileage at Service"
            type="number"
            suffix="mi"
            variant="outlined"
            density="comfortable"
            readonly
            hint="Auto-filled from vehicle's current mileage"
            persistent-hint
            :rules="[rules.required, rules.nonNegative]"
            class="mb-2"
          />

          <v-divider class="my-3" />
          <p class="text-xs text-slate-500 dark:text-slate-400 mb-3 font-medium">Next Service Due (optional)</p>

          <v-text-field
            v-model="form.next_due_date"
            label="Next Due Date"
            type="date"
            variant="outlined"
            density="comfortable"
            class="mb-2"
          />

          <v-text-field
            v-model.number="form.next_due_mileage"
            label="Next Due Mileage"
            type="number"
            min="0"
            suffix="mi"
            variant="outlined"
            density="comfortable"
            class="mb-2"
          />
        </v-form>
      </v-card-text>

      <v-card-actions class="pa-4 pt-0">
        <v-spacer />
        <v-btn variant="text" class="text-none" :disabled="isSubmitting" @click="handleClose">Cancel</v-btn>
        <v-btn
          color="primary"
          variant="flat"
          class="text-none"
          :loading="isSubmitting"
          :disabled="!isValid"
          @click="handleSubmit"
        >
          {{ isEditing ? 'Save Changes' : 'Save Record' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useMaintenanceTypes } from '@/composables/api/core/useMaintenanceTypes'
import type {
  CreateMaintenanceRecordDto,
  UpdateMaintenanceRecordDto,
  MaintenanceRecord,
} from '@/types/maintenanceRecord'

const props = defineProps<{
  modelValue: boolean
  vehicleId: string
  currentMileage?: number
  record?: MaintenanceRecord
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: [data: CreateMaintenanceRecordDto | UpdateMaintenanceRecordDto]
}>()

const { maintenanceTypes, isLoading: isLoadingTypes, fetchMaintenanceTypes } = useMaintenanceTypes()

const isEditing = computed(() => !!props.record)

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const formRef = ref()
const isValid = ref(false)
const isSubmitting = ref(false)

const defaultForm = () => ({
  maintenance_type_id: props.record?.maintenance_type_id ?? '',
  service_date: props.record
    ? new Date(props.record.service_date).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10),
  mileage_at_service: props.record?.mileage_at_service ?? props.currentMileage ?? 0,
  next_due_date: props.record?.next_due_date ? new Date(props.record.next_due_date).toISOString().slice(0, 10) : '',
  next_due_mileage: props.record?.next_due_mileage ?? (undefined as number | undefined),
})

const form = ref(defaultForm())

const rules = {
  required: (v: string | number) => !!v || v === 0 || 'Required',
  nonNegative: (v: number) => v >= 0 || 'Must be 0 or greater',
}

watch(isOpen, (open) => {
  if (open) {
    form.value = defaultForm()
    formRef.value?.resetValidation()
    fetchMaintenanceTypes()
  }
})

watch(
  () => props.record,
  () => {
    if (isOpen.value) {
      form.value = defaultForm()
      formRef.value?.resetValidation()
    }
  },
)

function handleClose() {
  form.value = defaultForm()
  formRef.value?.resetValidation()
  isOpen.value = false
}

async function handleSubmit() {
  const { valid } = await formRef.value?.validate()
  if (!valid) return

  isSubmitting.value = true

  if (isEditing.value) {
    const dto: UpdateMaintenanceRecordDto = {
      maintenance_type_id: form.value.maintenance_type_id,
      service_date: new Date(form.value.service_date).toISOString(),
      mileage_at_service: form.value.mileage_at_service,
      ...(form.value.next_due_date && { next_due_date: new Date(form.value.next_due_date).toISOString() }),
      ...(form.value.next_due_mileage &&
        form.value.next_due_mileage > 0 && { next_due_mileage: form.value.next_due_mileage }),
    }
    emit('submit', dto)
  } else {
    const dto: CreateMaintenanceRecordDto = {
      vehicle_id: props.vehicleId,
      maintenance_type_id: form.value.maintenance_type_id,
      service_date: new Date(form.value.service_date).toISOString(),
      mileage_at_service: form.value.mileage_at_service,
      ...(form.value.next_due_date && { next_due_date: new Date(form.value.next_due_date).toISOString() }),
      ...(form.value.next_due_mileage !== undefined &&
        form.value.next_due_mileage > 0 && { next_due_mileage: form.value.next_due_mileage }),
    }
    emit('submit', dto)
  }
}

function setSubmitting(value: boolean) {
  isSubmitting.value = value
}

function close() {
  handleClose()
}

defineExpose({ setSubmitting, close })
</script>
