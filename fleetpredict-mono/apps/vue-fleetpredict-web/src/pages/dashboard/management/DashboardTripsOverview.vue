<template>
  <div>
    <!-- Stats Row -->
    <div class="grid grid-cols-4 gap-4 mb-6 max-lg:grid-cols-2 max-sm:grid-cols-1">
      <div
        class="group relative bg-linear-to-br from-indigo-500 to-blue-600 rounded-sm p-5! overflow-hidden shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 hover:-translate-y-1 transition-all duration-300 cursor-default"
      >
        <div class="relative flex items-center gap-4">
          <div class="w-14 h-14 rounded-sm bg-white/20 backdrop-blur flex items-center justify-center">
            <v-icon icon="mdi-road-variant" size="28" color="white" />
          </div>
          <div class="flex flex-col">
            <span class="text-xs font-bold text-white/70 uppercase tracking-wider">Total Trips</span>
            <span class="text-3xl font-black text-white leading-tight">{{ trips.length }}</span>
          </div>
        </div>
      </div>

      <div
        class="group relative bg-linear-to-br from-sky-500 to-cyan-600 rounded-sm p-5! overflow-hidden shadow-lg shadow-sky-500/20 hover:shadow-xl hover:shadow-sky-500/30 hover:-translate-y-1 transition-all duration-300 cursor-default"
      >
        <div class="relative flex items-center gap-4">
          <div class="w-14 h-14 rounded-sm bg-white/20 backdrop-blur flex items-center justify-center">
            <v-icon icon="mdi-map-marker-distance" size="28" color="white" />
          </div>
          <div class="flex flex-col">
            <span class="text-xs font-bold text-white/70 uppercase tracking-wider">Total Mileage</span>
            <span class="text-3xl font-black text-white leading-tight">{{ formattedTotalMileage }}</span>
          </div>
        </div>
      </div>

      <div
        class="group relative bg-linear-to-br from-emerald-500 to-teal-600 rounded-sm p-5! overflow-hidden shadow-lg shadow-emerald-500/20 hover:shadow-xl hover:shadow-emerald-500/30 hover:-translate-y-1 transition-all duration-300 cursor-default"
      >
        <div class="relative flex items-center gap-4">
          <div class="w-14 h-14 rounded-sm bg-white/20 backdrop-blur flex items-center justify-center">
            <v-icon icon="mdi-cash-multiple" size="28" color="white" />
          </div>
          <div class="flex flex-col">
            <span class="text-xs font-bold text-white/70 uppercase tracking-wider">Reimbursement</span>
            <span class="text-3xl font-black text-white leading-tight">{{ formattedTotalReimbursement }}</span>
          </div>
        </div>
      </div>

      <div
        class="group relative bg-linear-to-br from-purple-500 to-violet-600 rounded-sm p-5! overflow-hidden shadow-lg shadow-purple-500/20 hover:shadow-xl hover:shadow-purple-500/30 hover:-translate-y-1 transition-all duration-300 cursor-default"
      >
        <div class="relative flex items-center gap-4">
          <div class="w-14 h-14 rounded-sm bg-white/20 backdrop-blur flex items-center justify-center">
            <v-icon icon="mdi-speedometer" size="28" color="white" />
          </div>
          <div class="flex flex-col">
            <span class="text-xs font-bold text-white/70 uppercase tracking-wider">Avg Distance</span>
            <span class="text-3xl font-black text-white leading-tight">{{ formattedAvgDistance }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
      <!-- Left Column -->
      <div class="flex flex-col gap-6">
        <!-- Monthly Mileage Chart -->
        <div
          class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 overflow-hidden transition-colors duration-300"
        >
          <div class="flex items-center gap-3 p-5! pb-0">
            <div
              class="w-10 h-10 rounded-sm bg-linear-to-br from-sky-500 to-cyan-600 flex items-center justify-center shadow-md"
            >
              <v-icon icon="mdi-chart-bar" size="22" color="white" />
            </div>
            <div>
              <h2 class="text-base font-bold text-slate-900 dark:text-white">Monthly Mileage</h2>
              <p class="text-xs text-gray-500 dark:text-gray-400">Total miles driven per month</p>
            </div>
          </div>
          <div class="p-5!">
            <div v-if="trips.length > 0" class="h-64">
              <Bar :data="monthlyMileageChartData" :options="barChartOptions" />
            </div>
            <div v-else class="flex flex-col items-center justify-center py-12 text-center">
              <v-icon icon="mdi-chart-bar" size="48" color="grey-lighten-1" class="mb-4" />
              <p class="text-sm text-gray-500 dark:text-gray-400">No trip data to display</p>
            </div>
          </div>
        </div>

        <!-- Recent Trips -->
        <div
          class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 overflow-hidden transition-colors duration-300"
        >
          <div class="flex items-center gap-3 p-5! pb-0">
            <div
              class="w-10 h-10 rounded-sm bg-linear-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-md"
            >
              <v-icon icon="mdi-history" size="22" color="white" />
            </div>
            <div>
              <h2 class="text-base font-bold text-slate-900 dark:text-white">Recent Trips</h2>
              <p class="text-xs text-gray-500 dark:text-gray-400">Latest logged trips</p>
            </div>
          </div>
          <div class="p-5!">
            <div v-if="recentTrips.length > 0" class="flex flex-col gap-3">
              <div
                v-for="trip in recentTrips"
                :key="trip.id"
                class="group flex items-center gap-3 p-4! rounded-sm border border-slate-200/50 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50/50 dark:bg-slate-800/50 transition-all duration-200 hover:shadow-md"
              >
                <div
                  class="w-12 h-12 rounded-sm bg-linear-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 flex flex-col items-center justify-center shrink-0"
                >
                  <span class="text-[10px] font-bold text-slate-500 dark:text-slate-300 uppercase">{{
                    getMonthShort(trip.date)
                  }}</span>
                  <span class="text-lg font-black text-slate-800 dark:text-white leading-none">{{
                    getDay(trip.date)
                  }}</span>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-slate-900 dark:text-white truncate">{{ trip.purpose }}</span>
                  </div>
                  <div v-if="trip.start_location || trip.end_location" class="flex items-center gap-1.5 mt-0.5 min-w-0">
                    <v-icon icon="mdi-map-marker" size="12" color="grey" class="shrink-0" />
                    <span class="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {{ trip.start_location }}{{ trip.start_location && trip.end_location ? ' → ' : ''
                      }}{{ trip.end_location }}
                    </span>
                  </div>
                </div>
                <div class="text-right shrink-0">
                  <p class="text-sm font-bold text-slate-900 dark:text-white">
                    {{ trip.distance_miles.toFixed(1) }} mi
                  </p>
                  <p class="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {{ formatReimbursement(trip) }}
                  </p>
                </div>
              </div>
            </div>
            <div v-else class="flex flex-col items-center justify-center py-12 text-center">
              <div
                class="w-16 h-16 rounded-full bg-linear-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center mb-4"
              >
                <v-icon icon="mdi-road-variant" size="32" color="grey-lighten-1" />
              </div>
              <p class="text-sm font-semibold text-gray-600 dark:text-gray-300">No trips yet</p>
              <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">Log your first trip to get started</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column -->
      <div class="flex flex-col gap-6">
        <!-- Reimbursement by Month Chart -->
        <div
          class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 overflow-hidden transition-colors duration-300"
        >
          <div class="flex items-center gap-3 p-5! pb-0">
            <div
              class="w-10 h-10 rounded-sm bg-linear-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md"
            >
              <v-icon icon="mdi-chart-timeline-variant" size="22" color="white" />
            </div>
            <div>
              <h2 class="text-base font-bold text-slate-900 dark:text-white">Reimbursement Trend</h2>
              <p class="text-xs text-gray-500 dark:text-gray-400">Monthly reimbursement totals</p>
            </div>
          </div>
          <div class="p-5!">
            <div v-if="trips.length > 0" class="h-64">
              <Line :data="monthlyReimbursementChartData" :options="lineChartOptions" />
            </div>
            <div v-else class="flex flex-col items-center justify-center py-12 text-center">
              <v-icon icon="mdi-chart-timeline-variant" size="48" color="grey-lighten-1" class="mb-4" />
              <p class="text-sm text-gray-500 dark:text-gray-400">No reimbursement data to display</p>
            </div>
          </div>
        </div>

        <!-- Top Vehicles by Mileage -->
        <div
          class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 overflow-hidden transition-colors duration-300"
        >
          <div class="flex items-center gap-3 p-5! pb-0">
            <div
              class="w-10 h-10 rounded-sm bg-linear-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-md"
            >
              <v-icon icon="mdi-car-multiple" size="22" color="white" />
            </div>
            <div>
              <h2 class="text-base font-bold text-slate-900 dark:text-white">Top Vehicles by Mileage</h2>
              <p class="text-xs text-gray-500 dark:text-gray-400">Most driven vehicles in your fleet</p>
            </div>
          </div>
          <div class="p-5!">
            <div v-if="topVehicles.length > 0" class="flex flex-col gap-3">
              <div
                v-for="(entry, index) in topVehicles"
                :key="entry.vehicleId"
                class="flex items-center gap-3 p-4! rounded-sm border border-slate-200/50 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/50"
              >
                <div
                  class="w-10 h-10 rounded-sm flex items-center justify-center text-white font-bold shadow-md shrink-0"
                  :class="rankGradient(index)"
                >
                  #{{ index + 1 }}
                </div>
                <div class="flex-1 min-w-0">
                  <span class="font-bold text-slate-900 dark:text-white truncate block">{{ entry.name }}</span>
                  <span class="text-xs text-gray-500 dark:text-gray-400">{{ entry.tripCount }} trips</span>
                </div>
                <div class="text-right shrink-0">
                  <p class="text-sm font-bold text-slate-900 dark:text-white">
                    {{ entry.totalMiles.toLocaleString('en-US', { maximumFractionDigits: 1 }) }} mi
                  </p>
                </div>
              </div>
            </div>
            <div v-else class="flex flex-col items-center justify-center py-12 text-center">
              <div
                class="w-16 h-16 rounded-full bg-linear-to-br from-purple-100 to-violet-100 dark:from-purple-900/50 dark:to-violet-900/50 flex items-center justify-center mb-4"
              >
                <v-icon icon="mdi-car-multiple" size="32" color="purple-lighten-2" />
              </div>
              <p class="text-sm font-semibold text-gray-600 dark:text-gray-300">No vehicle data</p>
              <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">Trips with vehicles will appear here</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Bar, Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { useTrips } from '@/composables/api/core/organization/useTrips'
import { useVehicles } from '@/composables/api/core/organization/useVehicles'
import { useTheme } from '@/composables/infrastructure/useTheme'
import { chartColors, chartTickColor, chartGridColor } from '@/styles/colors'
import { useTripsStore } from '@/stores/trips'
import { useVehiclesStore } from '@/stores/vehicles'
import { storeToRefs } from 'pinia'
import type { Trip } from '@/types/trip'
import { formatUSD } from '@/utils/currencyFormatters'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const { fetchTrips } = useTrips()
const { fetchVehicles } = useVehicles()
const { trips, recentTrips } = storeToRefs(useTripsStore())
const { vehicles } = storeToRefs(useVehiclesStore())
const { isDark } = useTheme()

onMounted(async () => {
  await Promise.all([fetchTrips(), fetchVehicles()])
})

// Stats
const totalMileage = computed(() => trips.value.reduce((sum, t) => sum + t.distance_miles, 0))

const totalReimbursement = computed(() =>
  trips.value.reduce((sum, t) => sum + (t.distance_miles * t.reimbursement_rate) / 100, 0),
)

const avgDistance = computed(() => (trips.value.length > 0 ? totalMileage.value / trips.value.length : 0))

const formattedTotalMileage = computed(() => totalMileage.value.toLocaleString('en-US', { maximumFractionDigits: 0 }))

const formattedTotalReimbursement = computed(() => formatUSD(totalReimbursement.value))

const formattedAvgDistance = computed(
  () => avgDistance.value.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' mi',
)

// Monthly aggregations
const monthlyAggregates = computed(() => {
  const map = new Map<string, { mileage: number; reimbursement: number }>()

  for (const trip of trips.value) {
    const month = trip.date.substring(0, 7)
    const existing = map.get(month) || { mileage: 0, reimbursement: 0 }
    existing.mileage += trip.distance_miles
    existing.reimbursement += (trip.distance_miles * trip.reimbursement_rate) / 100
    map.set(month, existing)
  }

  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-6)
})

const monthLabels = computed(() =>
  monthlyAggregates.value.map(([month]) => {
    const [year, m] = month.split('-')
    const date = new Date(parseInt(year!), parseInt(m!) - 1)
    return date.toLocaleDateString('en-US', { month: 'short' })
  }),
)

const monthlyMileageChartData = computed(() => ({
  labels: monthLabels.value,
  datasets: [
    {
      label: 'Miles',
      data: monthlyAggregates.value.map(([, v]) => v.mileage),
      backgroundColor: chartColors.brandAlpha70,
      borderColor: chartColors.brand,
      borderWidth: 2,
      borderRadius: 6,
    },
  ],
}))

const monthlyReimbursementChartData = computed(() => ({
  labels: monthLabels.value,
  datasets: [
    {
      label: 'Reimbursement',
      data: monthlyAggregates.value.map(([, v]) => v.reimbursement),
      borderColor: chartColors.success,
      backgroundColor: chartColors.successAlpha10,
      tension: 0.4,
      fill: true,
      pointBackgroundColor: chartColors.success,
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: 5,
      pointHoverRadius: 7,
    },
  ],
}))

const barChartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: { color: chartGridColor(isDark.value) },
      ticks: {
        font: { size: 11 },
        color: chartTickColor(isDark.value),
      },
    },
    x: {
      grid: { display: false },
      ticks: { font: { size: 11 }, color: isDark.value ? '#94a3b8' : '#64748b' },
    },
  },
}))

const lineChartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: { color: chartGridColor(isDark.value) },
      ticks: {
        callback: (value: number | string) => '$' + value,
        font: { size: 11 },
        color: chartTickColor(isDark.value),
      },
    },
    x: {
      grid: { display: false },
      ticks: { font: { size: 11 }, color: isDark.value ? '#94a3b8' : '#64748b' },
    },
  },
}))

// Top vehicles
const topVehicles = computed(() => {
  const map = new Map<string, { name: string; totalMiles: number; tripCount: number }>()

  for (const trip of trips.value) {
    if (!trip.vehicle_id) continue
    const existing = map.get(trip.vehicle_id) || { name: '', totalMiles: 0, tripCount: 0 }
    existing.totalMiles += trip.distance_miles
    existing.tripCount++
    if (!existing.name) {
      const vehicle = vehicles.value.find((v) => v.id === trip.vehicle_id)
      existing.name = vehicle?.name || 'Unknown'
    }
    map.set(trip.vehicle_id, existing)
  }

  return [...map.entries()]
    .map(([vehicleId, data]) => ({ vehicleId, ...data }))
    .sort((a, b) => b.totalMiles - a.totalMiles)
    .slice(0, 5)
})

// Helpers
function getMonthShort(dateStr: string) {
  const date = new Date(dateStr + 'T00:00:00')
  return date.toLocaleDateString('en-US', { month: 'short' })
}

function getDay(dateStr: string) {
  const date = new Date(dateStr + 'T00:00:00')
  return date.getDate()
}

function formatReimbursement(trip: Trip) {
  const amount = (trip.distance_miles * trip.reimbursement_rate) / 100
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}

function rankGradient(index: number) {
  const gradients = [
    'bg-gradient-to-br from-amber-400 to-amber-600',
    'bg-gradient-to-br from-slate-400 to-slate-500',
    'bg-gradient-to-br from-orange-400 to-orange-600',
    'bg-gradient-to-br from-blue-400 to-blue-500',
    'bg-gradient-to-br from-indigo-400 to-indigo-500',
  ]
  return gradients[index] || gradients[4]
}
</script>
