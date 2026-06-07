<template>
  <v-dialog v-model="isOpen" max-width="500" persistent scrollable>
    <v-card>
      <v-card-title class="d-flex align-center">
        <div
          class="w-8 h-8 rounded-sm bg-linear-to-br from-amber-500 to-orange-500 flex items-center justify-center mr-3"
        >
          <v-icon icon="mdi-clipboard-check-outline" size="18" color="white" />
        </div>
        <div>
          <span class="text-lg font-bold">Vehicle Inspection</span>
          <p class="text-xs text-medium-emphasis mb-0">DVIR - Driver Vehicle Inspection Report</p>
        </div>
      </v-card-title>

      <v-divider />

      <v-card-text>
        <div class="flex flex-col gap-3">
          <div class="flex items-center justify-between px-4 py-3 rounded-sm bg-slate-50 dark:bg-slate-700/50">
            <div class="flex items-center gap-3">
              <span class="text-xl">&#x1F6DE;</span>
              <span class="text-sm font-semibold text-slate-700 dark:text-slate-200">Tire Condition</span>
            </div>
            <div class="flex items-center gap-2">
              <span
                class="text-xs font-bold px-2 py-0.5 rounded-sm"
                :class="
                  form.tire_status
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
                    : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400'
                "
              >
                {{ form.tire_status ? 'Pass' : 'Fail' }}
              </span>
              <v-switch
                v-model="form.tire_status"
                hide-details
                density="compact"
                color="success"
                :disabled="isSaving"
              />
            </div>
          </div>

          <div class="flex items-center justify-between px-4 py-3 rounded-sm bg-slate-50 dark:bg-slate-700/50">
            <div class="flex items-center gap-3">
              <span class="text-xl">&#x1F527;</span>
              <span class="text-sm font-semibold text-slate-700 dark:text-slate-200">Brake Condition</span>
            </div>
            <div class="flex items-center gap-2">
              <span
                class="text-xs font-bold px-2 py-0.5 rounded-sm"
                :class="
                  form.brake_status
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
                    : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400'
                "
              >
                {{ form.brake_status ? 'Pass' : 'Fail' }}
              </span>
              <v-switch
                v-model="form.brake_status"
                hide-details
                density="compact"
                color="success"
                :disabled="isSaving"
              />
            </div>
          </div>

          <div class="flex items-center justify-between px-4 py-3 rounded-sm bg-slate-50 dark:bg-slate-700/50">
            <div class="flex items-center gap-3">
              <span class="text-xl">&#x1F50B;</span>
              <span class="text-sm font-semibold text-slate-700 dark:text-slate-200">Battery Status</span>
            </div>
            <div class="flex items-center gap-2">
              <span
                class="text-xs font-bold px-2 py-0.5 rounded-sm"
                :class="
                  form.battery_status
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
                    : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400'
                "
              >
                {{ form.battery_status ? 'Pass' : 'Fail' }}
              </span>
              <v-switch
                v-model="form.battery_status"
                hide-details
                density="compact"
                color="success"
                :disabled="isSaving"
              />
            </div>
          </div>
        </div>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" class="text-none" :disabled="isSaving" @click="handleCancel"> Cancel </v-btn>
        <v-btn
          color="primary"
          variant="flat"
          class="text-none"
          prepend-icon="mdi-content-save"
          rounded="sm"
          :loading="isSaving"
          @click="handleSave"
        >
          {{ dvirId ? 'Update Inspection' : 'Save Inspection' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useDvirReports } from '@/composables/api/core/organization/useDvirReports'
import { useMemberDvirReports } from '@/composables/api/core/member/useMemberDvirReports'
import { useNotification } from '@/composables/infrastructure/useNotification'

export interface DvirFormData {
  tire_status: boolean
  brake_status: boolean
  battery_status: boolean
}

export interface DvirSavedPayload {
  id: string
  tire_status: boolean
  brake_status: boolean
  battery_status: boolean
}

const props = withDefaults(defineProps<{
  modelValue: boolean
  tripId: string
  dvirId: string | null
  initialForm: DvirFormData
  useMemberApi?: boolean
}>(), {
  useMemberApi: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  saved: [payload: DvirSavedPayload]
}>()

const orgDvir = useDvirReports()
const memberDvir = useMemberDvirReports()
const createDvirReport = computed(() => props.useMemberApi ? memberDvir.createDvirReport : orgDvir.createDvirReport)
const updateDvirReport = computed(() => props.useMemberApi ? memberDvir.updateDvirReport : orgDvir.updateDvirReport)
const notification = useNotification()

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const isSaving = ref(false)
const form = ref<DvirFormData>({
  tire_status: true,
  brake_status: true,
  battery_status: true,
})

function handleCancel() {
  isOpen.value = false
}

async function handleSave() {
  isSaving.value = true

  const payload = {
    tire_status: form.value.tire_status,
    brake_status: form.value.brake_status,
    battery_status: form.value.battery_status,
  }

  if (props.dvirId) {
    const { data, error } = await updateDvirReport.value(props.dvirId, payload)
    isSaving.value = false

    if (error) {
      notification.error('Failed to update inspection: ' + error.message)
    } else {
      notification.success('Inspection updated!')
      isOpen.value = false
      emit('saved', { id: data?.id ?? props.dvirId, ...payload })
    }
  } else {
    const { data, error } = await createDvirReport.value({
      trip_id: props.tripId,
      ...payload,
    })
    isSaving.value = false

    if (error) {
      notification.error('Failed to save inspection: ' + error.message)
    } else {
      notification.success('Inspection saved!')
      isOpen.value = false
      emit('saved', { id: data?.id ?? '', ...payload })
    }
  }
}

// Reset form to initial values when dialog opens
watch(isOpen, (val) => {
  if (val) {
    form.value = { ...props.initialForm }
  }
})
</script>
