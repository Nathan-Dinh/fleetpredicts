<template>
  <div class="h-full min-h-0 flex flex-col overflow-hidden" :class="embedded ? '' : 'p-4 max-sm:p-2'">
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
          <!-- Date Range -->
          <div>
            <div class="flex items-center gap-2 mb-3!">
              <v-icon icon="mdi-calendar-range" size="16" color="grey" />
              <span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider"
                >Date Range</span
              >
            </div>
            <div class="flex flex-col gap-3">
              <v-text-field
                v-model="filters.dateFrom"
                label="From"
                type="date"
                variant="outlined"
                density="compact"
                clearable
                hide-details
              />
              <v-text-field
                v-model="filters.dateTo"
                label="To"
                type="date"
                variant="outlined"
                density="compact"
                clearable
                hide-details
              />
            </div>
          </div>

          <!-- Vehicle -->
          <div>
            <div class="flex items-center gap-2 mb-3!">
              <v-icon icon="mdi-car" size="16" color="grey" />
              <span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Vehicle</span>
            </div>
            <v-select
              v-model="filters.vehicleId"
              :items="vehicleOptions"
              item-title="name"
              item-value="id"
              label="Select vehicle"
              variant="outlined"
              density="compact"
              clearable
              hide-details
            />
          </div>

          <!-- Search -->
          <div>
            <div class="flex items-center gap-2 mb-3!">
              <v-icon icon="mdi-magnify" size="16" color="grey" />
              <span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Search</span>
            </div>
            <v-text-field
              v-model="filters.search"
              label="Search purpose"
              placeholder="Search..."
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
            class="text-none! w-full!"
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
        class="flex items-center justify-between px-5! py-4! max-sm:px-3! max-sm:py-3! border-b border-slate-200/50 dark:border-slate-700/50 shrink-0"
      >
        <div class="flex items-center gap-3 max-sm:gap-2">
          <div
            class="w-9 h-9 max-sm:w-7 max-sm:h-7 rounded-sm bg-linear-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-md shadow-indigo-500/30"
          >
            <v-icon icon="mdi-map-marker-distance" size="20" class="max-sm:text-[16px]!" color="white" />
          </div>
          <div>
            <h1 class="text-lg max-sm:text-base font-bold text-slate-900 dark:text-white leading-tight">
              Trip Records
            </h1>
            <p class="text-xs text-gray-500 dark:text-gray-400 max-sm:hidden">Detailed log of all trips</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <v-btn-toggle v-model="tripView" mandatory density="compact" variant="outlined" divided rounded="sm">
            <v-btn value="today" size="small" class="text-none!">Today</v-btn>
            <v-btn value="all" size="small" class="text-none!">All Trips</v-btn>
          </v-btn-toggle>
          <v-badge :model-value="!!hasFilters" dot color="primary" offset-x="-2" offset-y="-2">
            <v-btn
              variant="tonal"
              prepend-icon="mdi-filter-variant"
              class="text-none!"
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
            @click="showLogTripDialog = true"
          >
            <span class="max-sm:hidden">Log Trip</span>
          </v-btn>
        </div>
      </div>
      <!-- Mobile scroll hint -->
      <div
        class="hidden max-md:flex items-center gap-2 px-4! py-2! bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 text-xs text-muted shrink-0"
      >
        <v-icon icon="mdi-gesture-swipe-horizontal" size="16" />
        <span>Swipe to see more columns</span>
      </div>
      <!-- Data table -->
      <TripsTable
        :items="trips"
        :total-items="totalTrips"
        :loading="isLoading"
        :has-filters="!!hasFilters"
        :can-manage="canManage"
        :current-theme="currentTheme"
        @update:options="onTableOptions"
        @clear-filters="clearFilters"
        @log-trip="showLogTripDialog = true"
      />
    </div>

    <LogTripStepperDialog v-model="showLogTripDialog" @created="onTripCreated" />
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ embedded?: boolean }>(), { embedded: false })
import { useTrips } from '@/composables/api/core/organization/useTrips'
import { useVehicles } from '@/composables/api/core/organization/useVehicles'
import { useTripsStore } from '@/stores/trips'
import { useVehiclesStore } from '@/stores/vehicles'
import { useTheme } from '@/composables/infrastructure/useTheme'
import { useAuthStore } from '@/stores/auth'
import { storeToRefs } from 'pinia'
import type { TripFilterParams } from '@/types/trip'
import { formatVehicleName } from '@/utils/vehicleFormatters'
import TripsTable from '@/components/dashboard/tables/TripsTable.vue'
const router = useRouter()
const { fetchTrips } = useTrips()
const { load: loadVehicles } = useVehicles()
const { trips, totalTrips, isLoading: tripsLoading } = storeToRefs(useTripsStore())
const { vehicles, isLoading: vehiclesLoading } = storeToRefs(useVehiclesStore())
const isLoading = computed(() => tripsLoading.value || vehiclesLoading.value)
const { currentTheme } = useTheme()
const authStore = useAuthStore()
const canManage = computed(() => authStore.role === 'admin' || authStore.role === 'owner')

const showFilterDrawer = ref(false)
const showLogTripDialog = ref(false)
const tripView = ref<'today' | 'all'>('all')

type TableOptions = { page: number; itemsPerPage: number; sortBy: { key: string; order: 'asc' | 'desc' }[] }
const tableOptions = ref<TableOptions>({ page: 1, itemsPerPage: 10, sortBy: [{ key: 'date', order: 'desc' }] })

const filters = ref({
  dateFrom: '',
  dateTo: '',
  vehicleId: null as string | null,
  search: '',
})

const vehicleOptions = computed(() => vehicles.value.map((v) => ({ id: v.id, name: formatVehicleName(v) })))

const hasFilters = computed(
  () => filters.value.dateFrom || filters.value.dateTo || filters.value.vehicleId || filters.value.search,
)

function buildFilterParams(): TripFilterParams {
  const sort = tableOptions.value.sortBy[0]
  return {
    dateFrom: filters.value.dateFrom || undefined,
    dateTo: filters.value.dateTo || undefined,
    vehicleId: filters.value.vehicleId || undefined,
    search: filters.value.search || undefined,
    sortBy: sort?.key,
    sortOrder: sort?.order,
    page: tableOptions.value.page,
    itemsPerPage: tableOptions.value.itemsPerPage,
  }
}

onMounted(async () => {
  await loadVehicles()
})

async function onTableOptions(options: TableOptions) {
  tableOptions.value = options
  await fetchTrips(buildFilterParams())
}

watch(
  filters,
  async () => {
    tableOptions.value.page = 1
    await fetchTrips(buildFilterParams())
  },
  { deep: true },
)

watch(tripView, (val) => {
  if (val === 'today') {
    const today = new Date().toISOString().slice(0, 10)
    filters.value.dateFrom = today
    filters.value.dateTo = today
  } else {
    filters.value.dateFrom = ''
    filters.value.dateTo = ''
  }
})

function clearFilters() {
  tripView.value = 'all'
  filters.value = { dateFrom: '', dateTo: '', vehicleId: null, search: '' }
}

async function onTripCreated(tripId: string) {
  await fetchTrips(buildFilterParams())
  router.push({ name: 'dashboard-trip-detail', params: { id: tripId } })
}
</script>
