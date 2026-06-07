<template>
  <div class="h-full min-h-0 flex flex-col p-4 max-sm:p-2 overflow-hidden">
    <v-navigation-drawer
      v-model="showFilterDrawer"
      location="right"
      temporary
      width="320"
      class="bg-white! dark:bg-slate-800!"
    >
      <div class="flex flex-col h-full">
        <div class="flex items-center justify-between p-5! border-b border-slate-200 dark:border-slate-700">
          <div class="flex items-center gap-2">
            <v-icon icon="mdi-filter-variant" size="20" color="grey" />
            <span class="text-base font-semibold text-slate-900 dark:text-white">Filters</span>
          </div>
          <v-btn icon="mdi-close" size="small" variant="text" @click="showFilterDrawer = false" />
        </div>
        <div class="flex flex-col gap-6 p-5! flex-1 overflow-y-auto">
          <div>
            <div class="flex items-center gap-2 mb-3!">
              <v-icon icon="mdi-list-status" size="16" color="grey" />
              <span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</span>
            </div>
            <v-select
              v-model="filters.status"
              :items="STATUS_FILTER_OPTIONS"
              label="Status"
              variant="outlined"
              density="compact"
              clearable
              hide-details
            />
          </div>
          <div>
            <div class="flex items-center gap-2 mb-3!">
              <v-icon icon="mdi-magnify" size="16" color="grey" />
              <span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Search</span>
            </div>
            <v-text-field
              v-model="filters.search"
              label="Search"
              placeholder="Name, VIN, or plate"
              variant="outlined"
              density="compact"
              clearable
              hide-details
            />
          </div>
          <div>
            <div class="flex items-center gap-2 mb-3!">
              <v-icon icon="mdi-car" size="16" color="grey" />
              <span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Make</span>
            </div>
            <v-select
              v-model="filters.make"
              :items="makeOptions"
              label="Make"
              variant="outlined"
              density="compact"
              clearable
              hide-details
            />
          </div>
        </div>
        <div class="p-5! border-t border-slate-200 dark:border-slate-700">
          <v-btn
            v-if="hasFilters"
            variant="tonal"
            color="grey"
            class="text-none w-full"
            prepend-icon="mdi-close"
            @click="clearFilters"
          >
            Clear Filters
          </v-btn>
        </div>
      </div>
    </v-navigation-drawer>

    <!-- Data Table -->
    <div
      class="flex-1 flex flex-col min-h-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 overflow-hidden transition-colors duration-300"
    >
      <!-- Toolbar -->
      <div
        class="flex items-center justify-between px-5 py-4 max-sm:px-3 max-sm:py-3 border-b border-slate-200/50 dark:border-slate-700/50 shrink-0"
      >
        <div class="flex items-center gap-3 max-sm:gap-2">
          <div
            class="w-9 h-9 max-sm:w-7 max-sm:h-7 rounded-sm bg-linear-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md shadow-blue-500/30"
          >
            <v-icon icon="mdi-car-multiple" size="20" class="max-sm:text-[16px]!" color="white" />
          </div>
          <div>
            <h1 class="text-lg max-sm:text-base font-bold text-slate-900 dark:text-white leading-tight">Fleet</h1>
            <p class="text-xs text-gray-500 dark:text-gray-400 max-sm:hidden">Manage your fleet vehicles</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <v-badge :model-value="!!hasFilters" dot color="primary" offset-x="-2" offset-y="-2">
            <v-btn
              variant="tonal"
              prepend-icon="mdi-filter-variant"
              class="text-none"
              size="default"
              rounded="sm"
              @click="showFilterDrawer = true"
            >
              <span class="max-sm:hidden">Filters</span>
            </v-btn>
          </v-badge>
          <v-btn
            v-if="canManage"
            color="primary"
            prepend-icon="mdi-plus"
            class="text-none shadow-lg! shadow-blue-500/25!"
            size="default"
            rounded="sm"
            @click="showOnboardingDialog = true"
          >
            <span class="max-sm:hidden">Onboard Vehicle</span>
          </v-btn>
        </div>
      </div>
      <!-- Mobile scroll hint -->
      <div
        class="hidden max-md:flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 text-xs text-muted shrink-0"
      >
        <v-icon icon="mdi-gesture-swipe-horizontal" size="16" />
        <span>Swipe to see more columns</span>
      </div>
      <!-- Data table with pinned pagination -->
      <FleetTable
        :items="vehicles"
        :total-items="totalVehicles"
        :loading="isLoading"
        :has-filters="!!hasFilters"
        :can-manage="canManage"
        @update:options="onTableOptions"
        @status-change="handleStatusChange"
        @clear-filters="clearFilters"
        @onboard-vehicle="showOnboardingDialog = true"
      />
    </div>

    <VehicleOnboardingDialog v-model="showOnboardingDialog" @created="onVehicleCreated" />
  </div>
</template>

<script setup lang="ts">
import { useVehicles } from '@/composables/api/core/organization/useVehicles'
import { useVehiclesStore } from '@/stores/vehicles'
import { useNotification } from '@/composables/infrastructure/useNotification'
import { useAuthStore } from '@/stores/auth'
import { storeToRefs } from 'pinia'
import type { VehicleFilterParams, VehicleStatus } from '@/types/vehicle'
import { STATUS_FILTER_OPTIONS } from '@/constants/dashboardVehiclesConstants'

const router = useRouter()
const { fetchVehicles, updateVehicleStatus } = useVehicles()
const { vehicles, totalVehicles, isLoading } = storeToRefs(useVehiclesStore())
const notification = useNotification()
const authStore = useAuthStore()
const canManage = computed(() => authStore.role === 'admin' || authStore.role === 'owner')

const showFilterDrawer = ref(false)
const showOnboardingDialog = ref(false)

type TableOptions = { page: number; itemsPerPage: number; sortBy: { key: string; order: 'asc' | 'desc' }[] }
const tableOptions = ref<TableOptions>({ page: 1, itemsPerPage: 10, sortBy: [] })

const filters = ref({
  status: null as VehicleStatus | null,
  search: '',
  make: null as string | null,
})

const makeOptions = computed(() => {
  const makes = [...new Set(vehicles.value.map((v) => v.make))]
  return makes.sort()
})

const hasFilters = computed(() => filters.value.status || filters.value.search || filters.value.make)

function buildFilterParams(): VehicleFilterParams {
  const sort = tableOptions.value.sortBy[0]
  return {
    ...filters.value,
    sortBy: sort?.key,
    sortOrder: sort?.order,
    page: tableOptions.value.page,
    itemsPerPage: tableOptions.value.itemsPerPage,
  }
}

async function onTableOptions(options: TableOptions) {
  tableOptions.value = options
  await fetchVehicles(buildFilterParams())
}

watch(
  filters,
  async () => {
    tableOptions.value.page = 1
    await fetchVehicles(buildFilterParams())
  },
  { deep: true },
)

function clearFilters() {
  filters.value = { status: null, search: '', make: null }
}

async function onVehicleCreated() {
  await fetchVehicles(buildFilterParams())
}

async function handleStatusChange(vehicleId: string, status: VehicleStatus) {
  const { error } = await updateVehicleStatus(vehicleId, status)
  if (error) notification.error('Failed to update status: ' + error.message)
  else notification.success('Status updated!')
}
</script>
