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
            <v-icon icon="mdi-road-variant" size="20" class="max-sm:text-[16px]!" color="white" />
          </div>
          <div>
            <h1 class="text-lg max-sm:text-base font-bold text-slate-900 dark:text-white leading-tight">
              Trip History
            </h1>
            <p class="text-xs text-gray-500 dark:text-gray-400 max-sm:hidden">Your past trips and mileage</p>
          </div>
        </div>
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
      </div>

      <!-- Mobile scroll hint -->
      <div
        class="hidden max-md:flex items-center gap-2 px-4! py-2! bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 text-xs text-muted shrink-0"
      >
        <v-icon icon="mdi-gesture-swipe-horizontal" size="16" />
        <span>Swipe to see more columns</span>
      </div>

      <!-- Data table -->
      <TripHistoryTable
        :items="trips"
        :total-items="totalTrips"
        :loading="isLoading"
        :has-filters="!!hasFilters"
        :current-theme="currentTheme"
        @update:options="onTableOptions"
        @clear-filters="clearFilters"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useMemberTrips } from '@/composables/api/core/member/useMemberTrips'
import { useTripsStore } from '@/stores/trips'
import { useTheme } from '@/composables/infrastructure/useTheme'
import { storeToRefs } from 'pinia'
import TripHistoryTable from '@/components/dashboard/tables/TripHistoryTable.vue'

const { fetchMemberTrips } = useMemberTrips()
const { trips, totalTrips, isLoading } = storeToRefs(useTripsStore())
const { currentTheme } = useTheme()

const showFilterDrawer = ref(false)

type TableOptions = { page: number; itemsPerPage: number; sortBy: { key: string; order: 'asc' | 'desc' }[] }
const tableOptions = ref<TableOptions>({ page: 1, itemsPerPage: 10, sortBy: [{ key: 'date', order: 'desc' }] })

const filters = ref({
  dateFrom: '',
  dateTo: '',
  search: '',
})


const hasFilters = computed(() => filters.value.dateFrom || filters.value.dateTo || filters.value.search)

function buildFilterParams() {
  const sort = tableOptions.value.sortBy[0]
  return {
    dateFrom: filters.value.dateFrom || undefined,
    dateTo: filters.value.dateTo || undefined,
    search: filters.value.search || undefined,
    sortBy: sort?.key,
    sortOrder: sort?.order,
    page: tableOptions.value.page,
    itemsPerPage: tableOptions.value.itemsPerPage,
  }
}

onMounted(async () => {
  await fetchMemberTrips(buildFilterParams())
})

async function onTableOptions(options: TableOptions) {
  tableOptions.value = options
  await fetchMemberTrips(buildFilterParams())
}

watch(
  filters,
  async () => {
    tableOptions.value.page = 1
    await fetchMemberTrips(buildFilterParams())
  },
  { deep: true },
)

function clearFilters() {
  filters.value = { dateFrom: '', dateTo: '', search: '' }
}
</script>
