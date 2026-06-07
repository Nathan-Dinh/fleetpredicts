<template>
  <div class="max-w-350! mx-auto! pt-16! max-sm:pt-14! pb-6! px-6! max-lg:px-4! max-sm:px-3!">
    <div class="flex flex-col gap-5">
      <!-- Header -->
      <div class="bg-surface rounded-sm border border-border p-6!">
        <h1 class="text-xl font-bold text-primary m-0! mb-1!">Welcome back</h1>
        <p class="text-sm text-muted m-0!">Your upcoming assigned trips are shown below.</p>
      </div>

      <!-- Loading skeleton -->
      <template v-if="isLoading">
        <v-skeleton-loader type="card" class="rounded-sm!" />
        <v-skeleton-loader type="card" class="rounded-sm!" />
      </template>

      <!-- Trip Cards -->
      <template v-else-if="trips.length > 0">
        <div class="flex items-center gap-3 mb-1!">
          <div
            class="w-9 h-9 rounded-sm bg-linear-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-md shadow-indigo-500/30"
          >
            <v-icon icon="mdi-road-variant" size="20" color="white" />
          </div>
          <div>
            <h2 class="text-base font-bold text-slate-900 dark:text-white m-0!">Assigned Trips</h2>
            <p class="text-xs text-slate-400 dark:text-slate-500 m-0!">Next 7 days</p>
          </div>
        </div>

        <div
          v-for="trip in trips"
          :key="trip.id"
          class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 transition-colors duration-300 overflow-hidden"
        >
          <!-- Card header: date badge + purpose + status -->
          <div class="p-6! pb-0!">
            <div class="flex items-start justify-between gap-4">
              <div class="flex items-center gap-4">
                <div
                  class="w-14 h-14 rounded-sm bg-linear-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 flex flex-col items-center justify-center shrink-0"
                >
                  <span class="text-[10px] font-bold text-slate-500 dark:text-slate-300 uppercase leading-none">
                    {{ getMonthShort(trip.date) }}
                  </span>
                  <span class="text-xl font-black text-slate-800 dark:text-white leading-none">
                    {{ getDay(trip.date) }}
                  </span>
                </div>
                <div>
                  <h3 class="text-lg font-bold text-slate-900 dark:text-white m-0! leading-tight">
                    {{ trip.purpose }}
                  </h3>
                  <p class="text-xs text-slate-400 dark:text-slate-500 m-0! mt-0.5!">
                    {{ formatDate(trip.date) }}
                  </p>
                </div>
              </div>
              <v-chip
                :color="statusColor(tripStatus(trip.date))"
                size="small"
                variant="tonal"
                class="shrink-0! font-semibold!"
              >
                {{ tripStatus(trip.date) }}
              </v-chip>
            </div>
          </div>

          <!-- Details strip -->
          <div class="flex flex-wrap gap-x-6 gap-y-3 px-6! py-4! mt-4! border-t border-slate-200/70 dark:border-slate-700/70">
            <!-- Vehicle -->
            <div>
              <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5!">Vehicle</p>
              <div
                v-if="trip.vehicle"
                class="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 rounded-sm"
              >
                <v-icon icon="mdi-car" size="14" color="blue" />
                <span class="text-sm font-medium text-blue-700 dark:text-blue-300">
                  {{ trip.vehicle.name }} &mdash; {{ trip.vehicle.make }} {{ trip.vehicle.model }}
                </span>
              </div>
              <span v-else class="text-sm text-slate-400 dark:text-slate-500 italic">No vehicle</span>
            </div>

            <!-- Start location -->
            <div v-if="trip.start_location">
              <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5!">Start</p>
              <div class="flex items-center gap-1.5">
                <v-icon icon="mdi-map-marker" size="14" color="green" />
                <span class="text-sm text-slate-700 dark:text-slate-300">{{ trip.start_location }}</span>
              </div>
            </div>

            <!-- End location -->
            <div v-if="trip.end_location">
              <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5!">End</p>
              <div class="flex items-center gap-1.5">
                <v-icon icon="mdi-map-marker-check" size="14" color="red" />
                <span class="text-sm text-slate-700 dark:text-slate-300">{{ trip.end_location }}</span>
              </div>
            </div>
          </div>

          <!-- Metrics row -->
          <div class="flex flex-wrap gap-x-6 gap-y-3 px-6! pb-4! border-b border-slate-200/70 dark:border-slate-700/70">
            <div>
              <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5!">Distance</p>
              <div class="flex items-center gap-1.5">
                <v-icon icon="mdi-map-marker-distance" size="18" color="indigo" />
                <span class="text-sm font-black text-slate-900 dark:text-white">{{ trip.distance_miles.toFixed(1) }}</span>
                <span class="text-xs text-slate-400 dark:text-slate-500">mi</span>
              </div>
            </div>
            <div>
              <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5!">Reimbursement</p>
              <div
                class="inline-flex items-center gap-2 px-3 py-1 bg-linear-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/30 dark:to-teal-900/30 rounded-sm border border-emerald-100 dark:border-emerald-800/50"
              >
                <v-icon icon="mdi-cash" size="16" color="success" />
                <span class="text-sm font-bold text-emerald-600 dark:text-emerald-400">${{ reimbursement(trip).toFixed(2) }}</span>
              </div>
            </div>
            <div v-if="trip.route_duration_seconds != null">
              <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5!">Time</p>
              <div class="flex items-center gap-1.5">
                <v-icon icon="mdi-clock-outline" size="18" color="indigo" />
                <span class="text-sm font-black text-slate-900 dark:text-white">{{ formatDuration(trip.route_duration_seconds) }}</span>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-2 px-6! py-4! flex-wrap">
            <v-btn
              variant="tonal"
              size="small"
              prepend-icon="mdi-road-variant"
              :to="{ name: 'member-trip-detail', params: { id: trip.id } }"
              class="text-none!"
              rounded="sm"
            >
              View Trip Details
            </v-btn>
            <v-menu v-if="trip.start_coords && trip.end_coords">
              <template #activator="{ props: menuProps }">
                <v-btn
                  variant="tonal"
                  size="small"
                  prepend-icon="mdi-map-marker-path"
                  append-icon="mdi-chevron-down"
                  class="text-none!"
                  rounded="sm"
                  v-bind="menuProps"
                >
                  Open in Maps
                </v-btn>
              </template>
              <v-list density="compact">
                <v-list-item @click="openInGoogleMaps(trip)">
                  <template #prepend>
                    <v-icon icon="mdi-google" size="18" />
                  </template>
                  <v-list-item-title>Google Maps</v-list-item-title>
                </v-list-item>
                <v-list-item @click="openInAppleMaps(trip)">
                  <template #prepend>
                    <v-icon icon="mdi-apple" size="18" />
                  </template>
                  <v-list-item-title>Apple Maps</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
          </div>
        </div>
      </template>

      <!-- Empty state -->
      <div
        v-else
        class="bg-surface rounded-sm border border-border p-12! flex flex-col items-center gap-3 text-center"
      >
        <v-icon icon="mdi-calendar-remove-outline" size="48" class="text-muted!" />
        <p class="text-base font-semibold text-primary m-0!">No upcoming trips</p>
        <p class="text-sm text-muted m-0!">You have no assigned trips in the next 7 days. Check back later.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useMemberTrips } from '@/composables/api/core/member/useMemberTrips'
import { useTripsStore } from '@/stores/trips'
import { storeToRefs } from 'pinia'
import type { Trip } from '@/types/trip'
import { buildGoogleMapsDirectionsUrl, buildAppleMapsDirectionsUrl } from '@/utils/mapUrlBuilders'
import { getMonthShort, getDay } from '@/utils/dateFormatters'

const { fetchMemberTrips } = useMemberTrips()
const { trips, isLoading } = storeToRefs(useTripsStore())

function getDateString(offsetDays: number): string {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return d.toISOString().slice(0, 10)
}

onMounted(async () => {
  await fetchMemberTrips({
    dateFrom: getDateString(0),
    dateTo: getDateString(7),
    sortBy: 'date',
    sortOrder: 'asc',
  })
})

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-CA', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })
}

function tripStatus(dateStr: string): 'Upcoming' | 'Today' {
  return dateStr === getDateString(0) ? 'Today' : 'Upcoming'
}

function statusColor(status: ReturnType<typeof tripStatus>): string {
  return status === 'Today' ? 'green' : 'blue'
}

function reimbursement(trip: Trip): number {
  return (trip.distance_miles * trip.reimbursement_rate) / 100
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.round((seconds % 3600) / 60)
  if (hours > 0) return `${hours} hr ${minutes} min`
  return `${minutes} min`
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
