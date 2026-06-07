<template>
  <v-data-table-server
    :items="items"
    :items-length="totalItems"
    :headers="DASHBOARD_TRIPS_HEADERS"
    :loading="loading"
    :theme="currentTheme"
    items-per-page="10"
    class="elevation-0! bg-transparent! flex-1! min-h-0! flex! flex-col!"
    @update:options="emit('update:options', $event)"
  >
    <template #item.date="{ item }">
      <template v-for="d in [parseDateParts(item.date)]" :key="d.month">
        <div class="flex items-center gap-3 py-2">
          <div
            class="w-12 h-12 rounded-sm bg-linear-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 flex flex-col items-center justify-center"
          >
            <span class="text-[10px] font-bold text-slate-500 dark:text-slate-300 uppercase">{{ d.month }}</span>
            <span class="text-lg font-black text-slate-800 dark:text-white leading-none">{{ d.day }}</span>
          </div>
          <span class="text-sm text-gray-500 dark:text-gray-400">{{ d.year }}</span>
        </div>
      </template>
    </template>

    <template #item.purpose="{ item }">
      <div class="flex flex-col py-2 max-w-62.5">
        <span class="font-bold text-slate-900 dark:text-white truncate">{{ item.purpose }}</span>
        <div v-if="item.start_location || item.end_location" class="flex items-center gap-1.5 mt-1 min-w-0">
          <v-icon icon="mdi-map-marker" size="12" color="grey" class="shrink-0" />
          <span class="text-xs text-gray-500 dark:text-gray-400 truncate">
            {{ item.start_location }}{{ item.start_location && item.end_location ? ' → ' : ''
            }}{{ item.end_location }}
          </span>
        </div>
      </div>
    </template>

    <template #item.vehicle_id="{ item }">
      <div
        v-if="item.vehicle"
        class="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50! dark:bg-blue-900/30! rounded-sm"
      >
        <v-icon icon="mdi-car" size="16" color="blue" />
        <span class="text-sm font-medium text-blue-700 dark:text-blue-300">{{ item.vehicle.name }}</span>
      </div>
      <span v-else class="text-gray-400 dark:text-gray-500 italic">No vehicle</span>
    </template>

    <template #item.driver="{ item }">
      <div
        v-if="item.driver"
        class="inline-flex items-center gap-2 px-3 py-1.5 bg-violet-50! dark:bg-violet-900/30! rounded-sm"
      >
        <v-icon icon="mdi-account-tie" size="16" color="deep-purple" />
        <span class="text-sm font-medium text-violet-700 dark:text-violet-300">{{
          formatMemberName(item.driver)
        }}</span>
      </div>
      <span v-else class="text-gray-400 dark:text-gray-500 italic">—</span>
    </template>

    <template #item.distance_miles="{ item }">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-sm bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
          <v-icon icon="mdi-map-marker-distance" size="16" color="indigo" />
        </div>
        <div class="flex flex-col">
          <span class="font-bold text-slate-900 dark:text-white">{{ item.distance_miles.toFixed(1) }}</span>
          <span class="text-[10px] text-gray-400 dark:text-gray-500 uppercase">miles</span>
        </div>
      </div>
    </template>

    <template #item.reimbursement="{ item }">
      <div
        class="inline-flex items-center gap-2 px-3 py-2 bg-linear-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/30 dark:to-teal-900/30 rounded-sm border border-emerald-100 dark:border-emerald-800/50"
      >
        <v-icon icon="mdi-cash" size="18" color="success" />
        <span class="font-bold text-emerald-600 dark:text-emerald-400">{{ formatReimbursement(item) }}</span>
      </div>
    </template>

    <template #item.actions="{ item }">
      <v-btn
        icon="mdi-arrow-right"
        size="small"
        variant="text"
        class="hover:bg-slate-100! dark:hover:bg-slate-700! max-sm:min-w-11! max-sm:min-h-11!"
        @click="router.push({ name: 'dashboard-trip-detail', params: { id: item.id } })"
      />
    </template>

    <template #loading>
      <v-skeleton-loader type="table-row@10" />
    </template>

    <template #no-data>
      <div class="flex flex-col items-center justify-center py-16! text-center">
        <div
          class="w-24 h-24 rounded-full bg-linear-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center mb-6"
        >
          <v-icon icon="mdi-road-variant" size="48" color="grey-lighten-1" />
        </div>
        <p class="text-xl font-bold text-gray-700 dark:text-gray-200 mb-2">
          {{ hasFilters ? 'No trips match your filters' : 'No trips found' }}
        </p>
        <p class="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-xs">
          {{
            hasFilters
              ? 'Try adjusting your filters to see more results'
              : 'Log your first trip to start tracking mileage and reimbursements'
          }}
        </p>
        <v-btn
          v-if="!hasFilters && canManage"
          color="primary"
          prepend-icon="mdi-plus"
          class="text-none shadow-lg! shadow-blue-500/25!"
          rounded="sm"
          @click="emit('log-trip')"
        >
          Log Your First Trip
        </v-btn>
        <v-btn
          v-else
          variant="tonal"
          prepend-icon="mdi-filter-off"
          class="text-none!"
          rounded="sm"
          @click="emit('clear-filters')"
        >
          Clear All Filters
        </v-btn>
      </div>
    </template>
  </v-data-table-server>
</template>

<script setup lang="ts">
import type { Trip } from '@/types/trip'
import { formatUSD } from '@/utils/currencyFormatters'
import { formatMemberName } from '@/utils/memberFormatters'
import { parseDateParts } from '@/utils/dateFormatters'
import { DASHBOARD_TRIPS_HEADERS } from '@/constants/tableHeaders'

defineProps<{
  items: Trip[]
  totalItems: number
  loading: boolean
  hasFilters: boolean
  canManage: boolean
  currentTheme: string
}>()

const emit = defineEmits<{
  'update:options': [options: any]
  'clear-filters': []
  'log-trip': []
}>()

const router = useRouter()

function formatReimbursement(trip: Trip) {
  return formatUSD((trip.distance_miles * trip.reimbursement_rate) / 100)
}
</script>
