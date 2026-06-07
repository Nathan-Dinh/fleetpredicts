<template>
  <v-data-table-server
    :items="items"
    :items-length="totalItems"
    :headers="MEMBER_TRIP_HISTORY_HEADERS"
    :loading="loading"
    :theme="currentTheme"
    items-per-page="10"
    class="elevation-0 bg-transparent! flex-1! min-h-0! flex! flex-col!"
    @update:options="emit('update:options', $event)"
  >
    <template #item.date="{ item }">
      <div class="flex items-center gap-3 py-2">
        <div
          class="w-12 h-12 rounded-sm bg-linear-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 flex flex-col items-center justify-center"
        >
          <span class="text-[10px] font-bold text-slate-500 dark:text-slate-300 uppercase">{{
            getMonthShort(item.date)
          }}</span>
          <span class="text-lg font-black text-slate-800 dark:text-white leading-none">{{ getDay(item.date) }}</span>
        </div>
        <span class="text-sm text-gray-500 dark:text-gray-400">{{ getYear(item.date) }}</span>
      </div>
    </template>

    <template #item.vehicle="{ item }">
      <v-btn
        v-if="item.vehicle"
        variant="tonal"
        size="small"
        rounded="sm"
        color="blue"
        class="text-none! px-3!"
        :to="{ name: 'member-vehicle-detail', params: { id: item.vehicle.id } }"
        prepend-icon="mdi-car"
      >
        {{ item.vehicle.name }}
      </v-btn>
      <span v-else class="text-gray-400 dark:text-gray-500 italic">No vehicle</span>
    </template>

    <template #item.driver="{ item }">
      <div
        v-if="item.driver"
        class="inline-flex items-center gap-2 px-3 py-1.5 bg-violet-50! dark:bg-violet-900/30! rounded-sm"
      >
        <v-icon icon="mdi-account-tie" size="16" color="deep-purple" />
        <span class="text-sm font-medium text-violet-700 dark:text-violet-300">{{ formatMemberName(item.driver) }}</span>
      </div>
      <span v-else class="text-gray-400 dark:text-gray-500 italic">—</span>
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
        class="hover:bg-slate-100! dark:hover:bg-slate-700!"
        @click="router.push({ name: 'member-trip-detail', params: { id: item.id } })"
      />
      <v-menu v-if="item.start_coords && item.end_coords">
        <template #activator="{ props: menuProps }">
          <v-btn
            icon="mdi-map-marker-path"
            size="small"
            variant="text"
            class="hover:bg-slate-100! dark:hover:bg-slate-700!"
            v-bind="menuProps"
          />
        </template>
        <v-list density="compact">
          <v-list-item @click="openInGoogleMaps(item)">
            <template #prepend>
              <v-icon icon="mdi-google" size="18" />
            </template>
            <v-list-item-title>Google Maps</v-list-item-title>
          </v-list-item>
          <v-list-item @click="openInAppleMaps(item)">
            <template #prepend>
              <v-icon icon="mdi-apple" size="18" />
            </template>
            <v-list-item-title>Apple Maps</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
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
          {{ hasFilters ? 'Try adjusting your filters to see more results' : 'You have no trip history yet.' }}
        </p>
        <v-btn
          v-if="hasFilters"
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
import { getMonthShort, getDay, getYear } from '@/utils/dateFormatters'
import { MEMBER_TRIP_HISTORY_HEADERS } from '@/constants/tableHeaders'
import { buildGoogleMapsDirectionsUrl, buildAppleMapsDirectionsUrl } from '@/utils/mapUrlBuilders'
import { formatMemberName } from '@/utils/memberFormatters'

const router = useRouter()

defineProps<{
  items: Trip[]
  totalItems: number
  loading: boolean
  hasFilters: boolean
  currentTheme: string
}>()

const emit = defineEmits<{
  'update:options': [options: any]
  'clear-filters': []
}>()

function formatReimbursement(trip: Trip) {
  return formatUSD((trip.distance_miles * trip.reimbursement_rate) / 100)
}

function openInGoogleMaps(trip: Trip) {
  if (!trip.start_coords || !trip.end_coords) return
  const url = buildGoogleMapsDirectionsUrl(
    trip.start_coords,
    trip.end_coords,
    trip.route_geometry?.coordinates ?? undefined,
  )
  window.open(url, '_blank')
}

function openInAppleMaps(trip: Trip) {
  if (!trip.start_coords || !trip.end_coords) return
  const url = buildAppleMapsDirectionsUrl(trip.start_coords, trip.end_coords)
  window.open(url, '_blank')
}
</script>
