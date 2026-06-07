<template>
  <div class="pt-16! max-sm:pt-14! pb-6! px-6 max-lg:px-4 max-sm:px-3">
    <!-- Page Header -->
    <div class="relative mb-8">
      <div class="relative flex items-center justify-between max-sm:flex-col max-sm:items-start max-sm:gap-4">
        <div>
          <div class="flex items-center gap-3 max-sm:gap-2 mb-2">
            <div
              class="w-10 h-10 max-sm:w-8 max-sm:h-8 rounded-sm bg-linear-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg shadow-green-500/30"
            >
              <v-icon icon="mdi-clipboard-check" size="22" class="max-sm:text-[18px]!" color="white" />
            </div>
            <h1 class="text-3xl max-sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Safety Inspection
            </h1>
          </div>
          <p class="text-sm max-sm:text-xs text-gray-500 dark:text-gray-400 ml-13 max-sm:ml-10">
            {{ step === 'checklist' ? 'Complete all sections per Ontario O. Reg. 199/07 before submitting' : 'Enter certified mechanic information' }}
          </p>
        </div>
        <div class="flex items-center gap-3">
          <v-chip
            v-if="step === 'checklist'"
            :color="isAllChecked ? 'success' : checkedCount > 0 ? 'warning' : 'default'"
            variant="tonal"
            size="small"
            class="font-semibold"
          >
            {{ checkedCount }} / {{ totalCount }} items
          </v-chip>
          <v-chip v-else color="primary" variant="tonal" size="small" class="font-semibold">
            Step 2 of 2
          </v-chip>
          <v-btn variant="text" prepend-icon="mdi-arrow-left" class="text-none" rounded="sm" @click="handleCancel" />
        </div>
      </div>
    </div>

    <!-- Step 1: Checklist Card -->
    <div v-if="step === 'checklist'" class="bg-white/70 dark:bg-surface-warm/70 transition-colors duration-300">
      <v-expansion-panels v-model="openPanels" multiple variant="accordion">
        <v-expansion-panel v-for="section in sections" :key="section.id" :value="section.id">
          <v-expansion-panel-title>
            <div class="d-flex align-center gap-3">
              <v-icon :icon="section.icon" size="20" :color="getSectionColor(section)" />
              <div>
                <div class="font-semibold text-sm">{{ section.title }}</div>
                <div class="text-xs text-medium-emphasis">
                  {{ getSectionCheckedCount(section) }} / {{ section.items.length }} items
                </div>
              </div>
            </div>
            <template #actions>
              <v-chip :color="getSectionColor(section)" variant="tonal" size="x-small" class="mr-2">
                {{ getSectionCheckedCount(section) }}/{{ section.items.length }}
              </v-chip>
            </template>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <div v-for="subsection in section.subsections" :key="subsection.id" class="mb-3">
              <p class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 px-1">
                {{ subsection.title }}
              </p>
              <v-checkbox
                v-for="item in subsection.items"
                :key="item.key"
                v-model="checkedItems"
                :value="item.key"
                :label="item.label"
                density="compact"
                hide-details
                color="success"
                class="my-0"
              />
            </div>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>

      <v-divider />

      <div class="pa-4 d-flex align-center gap-2 flex-wrap">
        <v-btn
          variant="text"
          size="small"
          class="text-none"
          :prepend-icon="isAllChecked ? 'mdi-checkbox-blank-outline' : 'mdi-check-all'"
          @click="toggleAll"
        >
          {{ isAllChecked ? 'Deselect All' : 'Select All' }}
        </v-btn>
        <v-spacer />
        <v-btn variant="text" class="text-none" @click="handleCancel">Cancel</v-btn>
        <v-btn
          color="primary"
          variant="flat"
          class="text-none"
          append-icon="mdi-arrow-right"
          rounded="sm"
          @click="step = 'mechanic'"
        >
          Next
        </v-btn>
      </div>
    </div>

    <!-- Step 2: Mechanic Information -->
    <div
      v-else
      class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 p-6! transition-colors duration-300"
    >
      <div class="d-flex align-center gap-3 mb-6">
        <div
          class="w-10 h-10 rounded-sm bg-linear-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-md"
        >
          <v-icon icon="mdi-account-hard-hat" size="22" color="white" />
        </div>
        <div>
          <h3 class="text-base font-bold text-slate-900 dark:text-white">Certified Mechanic</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400">Enter the inspector's details to complete the report</p>
        </div>
      </div>

      <v-text-field
        v-model="mechanicName"
        label="Full Name"
        placeholder="e.g. John Smith"
        prepend-inner-icon="mdi-account"
        variant="outlined"
        density="comfortable"
        :rules="[rules.required]"
        class="mb-1"
      />
      <v-text-field
        v-model="mechanicLicense"
        label="License Number"
        placeholder="e.g. MEC-123456"
        prepend-inner-icon="mdi-card-account-details"
        variant="outlined"
        density="comfortable"
        :rules="[rules.required]"
        class="mb-1"
      />
      <v-text-field
        v-model="mechanicPhone"
        label="Phone Number"
        placeholder="e.g. (416) 555-0199"
        prepend-inner-icon="mdi-phone"
        variant="outlined"
        density="comfortable"
        :rules="[rules.required]"
        class="mb-1"
      />
      <v-checkbox
        v-model="mechanicSignature"
        label="I certify that the inspection was performed by a qualified mechanic"
        color="primary"
        hide-details
      />

      <v-divider class="my-4" />

      <div class="d-flex align-center gap-2 flex-wrap">
        <v-btn
          variant="text"
          class="text-none"
          prepend-icon="mdi-arrow-left"
          @click="step = 'checklist'"
        >
          Back
        </v-btn>
        <v-spacer />
        <v-btn variant="text" class="text-none" @click="handleCancel">Cancel</v-btn>
        <v-btn
          color="success"
          variant="flat"
          class="text-none"
          prepend-icon="mdi-shield-check"
          rounded="sm"
          :loading="isSubmitting"
          :disabled="!isMechanicFormValid"
          @click="handleSubmit"
        >
          Complete Safety Check
        </v-btn>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SafetyCheckInput } from '@/types/safetyCheck'
import { useSafetyChecks } from '@/composables/api/core/organization/useSafetyChecks'
import { useNotification } from '@/composables/infrastructure/useNotification'
import {
  type SafetyCheckSection,
  SAFETY_CHECK_SECTIONS,
  SAFETY_TOTAL_COUNT,
  ALL_SAFETY_ITEM_KEYS,
} from '@/constants/dashboardSafetyCheckConstants'

const route = useRoute()
const router = useRouter()
const { createSafetyCheck } = useSafetyChecks()
const notification = useNotification()

const vehicleId = route.params.id as string
const isSubmitting = ref(false)
const step = ref<'checklist' | 'mechanic'>('checklist')

const sections = SAFETY_CHECK_SECTIONS
const totalCount = SAFETY_TOTAL_COUNT
const allItemKeys = ALL_SAFETY_ITEM_KEYS

const checkedItems = ref<string[]>([])
const openPanels = ref<string[]>(sections.map((s) => s.id))

// Mechanic fields
const mechanicName = ref('')
const mechanicLicense = ref('')
const mechanicPhone = ref('')
const mechanicSignature = ref(false)

const rules = {
  required: (v: string) => !!v?.trim() || 'Required',
}

const isMechanicFormValid = computed(
  () =>
    mechanicName.value.trim() !== '' &&
    mechanicLicense.value.trim() !== '' &&
    mechanicPhone.value.trim() !== '' &&
    mechanicSignature.value,
)

const checkedCount = computed(() => checkedItems.value.length)
const isAllChecked = computed(() => checkedCount.value === totalCount)

// Compute all section counts in one pass per reactive update instead of 3x per section per render
const sectionCheckedCounts = computed(() => {
  const checked = new Set(checkedItems.value)
  return new Map(sections.map((s) => [s.id, s.items.filter((i) => checked.has(i.key)).length]))
})

function getSectionCheckedCount(section: SafetyCheckSection) {
  return sectionCheckedCounts.value.get(section.id) ?? 0
}

function getSectionColor(section: SafetyCheckSection) {
  const checked = getSectionCheckedCount(section)
  if (checked === 0) return 'default'
  if (checked === section.items.length) return 'success'
  return 'warning'
}

function toggleAll() {
  checkedItems.value = isAllChecked.value ? [] : [...allItemKeys]
}

function handleCancel() {
  router.back()
}

async function handleSubmit() {
  const input: SafetyCheckInput = {
    completed_at: new Date().toISOString(),
    checked_items: [...checkedItems.value],
    total_items: totalCount,
    mechanic_name: mechanicName.value.trim(),
    mechanic_license: mechanicLicense.value.trim(),
    mechanic_phone: mechanicPhone.value.trim(),
    mechanic_signature: mechanicSignature.value,
  }

  isSubmitting.value = true
  const { error } = await createSafetyCheck(vehicleId, input)
  isSubmitting.value = false

  if (error) {
    notification.error(`Failed to save safety check: ${error.message}`)
  } else {
    notification.success('Safety check completed!')
    router.back()
  }
}
</script>
