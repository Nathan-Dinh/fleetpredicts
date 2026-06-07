<template>
  <div>
    <!-- Loading state -->
    <template v-if="isLoading">
      <div class="flex items-center gap-3 mb-6 px-1">
        <v-progress-circular indeterminate size="20" width="2" color="indigo" />
        <span class="text-sm text-slate-500 dark:text-slate-400">Analyzing fleet maintenance risk...</span>
      </div>
      <div class="grid grid-cols-3 gap-4 mb-6 max-sm:grid-cols-1">
        <v-skeleton-loader v-for="n in 3" :key="n" type="card" class="rounded-sm" />
      </div>
      <div class="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
        <v-skeleton-loader type="card" class="rounded-sm" style="height: 340px" />
        <v-skeleton-loader type="card" class="rounded-sm" style="height: 340px" />
      </div>
    </template>

    <!-- Content -->
    <template v-else>
      <!-- Stats Row -->
      <div class="grid grid-cols-3 gap-4 mb-6 max-sm:grid-cols-1">
        <div
          class="group relative bg-linear-to-br from-emerald-500 to-green-600 rounded-sm p-5! overflow-hidden shadow-lg shadow-emerald-500/20 hover:shadow-xl hover:shadow-emerald-500/30 hover:-translate-y-1 transition-all duration-300 cursor-default"
        >
          <div class="relative flex items-center gap-4">
            <div class="w-14 h-14 rounded-sm bg-white/20 backdrop-blur flex items-center justify-center">
              <v-icon icon="mdi-check-circle" size="28" color="white" />
            </div>
            <div class="flex flex-col">
              <span class="text-xs font-bold text-white/70 uppercase tracking-wider">Healthy</span>
              <span class="text-3xl font-black text-white leading-tight">{{ healthyCount }}</span>
            </div>
          </div>
        </div>

        <div
          class="group relative bg-linear-to-br from-amber-500 to-yellow-600 rounded-sm p-5! overflow-hidden shadow-lg shadow-amber-500/20 hover:shadow-xl hover:shadow-amber-500/30 hover:-translate-y-1 transition-all duration-300 cursor-default"
        >
          <div class="relative flex items-center gap-4">
            <div class="w-14 h-14 rounded-sm bg-white/20 backdrop-blur flex items-center justify-center">
              <v-icon icon="mdi-alert" size="28" color="white" />
            </div>
            <div class="flex flex-col">
              <span class="text-xs font-bold text-white/70 uppercase tracking-wider">Attention Needed</span>
              <span class="text-3xl font-black text-white leading-tight">{{ attentionCount }}</span>
            </div>
          </div>
        </div>

        <div
          class="group relative bg-linear-to-br from-red-500 to-rose-600 rounded-sm p-5! overflow-hidden shadow-lg shadow-red-500/20 hover:shadow-xl hover:shadow-red-500/30 hover:-translate-y-1 transition-all duration-300 cursor-default"
        >
          <div class="relative flex items-center gap-4">
            <div class="w-14 h-14 rounded-sm bg-white/20 backdrop-blur flex items-center justify-center">
              <v-icon icon="mdi-alert-octagon" size="28" color="white" />
            </div>
            <div class="flex flex-col">
              <span class="text-xs font-bold text-white/70 uppercase tracking-wider">Maintenance Required</span>
              <span class="text-3xl font-black text-white leading-tight">{{ criticalCount }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- No data state -->
      <div
        v-if="fleetPredictions.length === 0"
        class="flex flex-col items-center justify-center py-24 text-center"
      >
        <div
          class="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-5"
        >
          <v-icon icon="mdi-brain" size="40" color="grey-lighten-1" />
        </div>
        <p class="text-lg font-bold text-slate-700 dark:text-slate-200 mb-1">No predictions available</p>
        <p class="text-sm text-slate-400 dark:text-slate-500">Add vehicles to your fleet to see AI maintenance risk analysis.</p>
      </div>

      <!-- Main content grid -->
      <div v-else class="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
        <!-- Risk Distribution Chart -->
        <div
          class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 overflow-hidden transition-colors duration-300"
        >
          <div class="flex items-center gap-3 p-5! pb-0">
            <div
              class="w-10 h-10 rounded-sm bg-linear-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md"
            >
              <v-icon icon="mdi-chart-donut" size="22" color="white" />
            </div>
            <div>
              <h2 class="text-base font-bold text-slate-900 dark:text-white">Risk Distribution</h2>
              <p class="text-xs text-gray-500 dark:text-gray-400">Fleet-wide maintenance risk breakdown</p>
            </div>
          </div>
          <div class="p-5!">
            <div class="h-64 flex items-center justify-center">
              <Doughnut :data="riskChartData" :options="doughnutOptions" />
            </div>
          </div>
        </div>

        <!-- Vehicles by Risk -->
        <div
          class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 overflow-hidden transition-colors duration-300"
        >
          <div class="flex items-center gap-3 p-5! pb-3!">
            <div
              class="w-10 h-10 rounded-sm bg-linear-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-md"
            >
              <v-icon icon="mdi-car-wrench" size="22" color="white" />
            </div>
            <div>
              <h2 class="text-base font-bold text-slate-900 dark:text-white">Vehicles by Risk</h2>
              <p class="text-xs text-gray-500 dark:text-gray-400">Sorted by maintenance probability</p>
            </div>
          </div>

          <div class="flex flex-col divide-y divide-slate-200/50 dark:divide-slate-700/50 max-h-64 overflow-y-auto">
            <div
              v-for="item in sortedByRisk"
              :key="item.vehicleId"
              class="group flex items-center gap-3 px-5! py-3! hover:bg-slate-50/70 dark:hover:bg-slate-700/40 transition-colors duration-150 cursor-pointer"
              @click="router.push({ name: 'dashboard-vehicle-detail', params: { id: item.vehicleId } })"
            >
              <div
                class="w-9 h-9 rounded-sm flex items-center justify-center text-white text-sm font-bold shrink-0 shadow"
                :class="tierAvatarClass(item.tier)"
              >
                {{ item.vehicleName.charAt(0) }}
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{{ item.vehicleName }}</p>
                <p class="text-xs text-slate-400 dark:text-slate-500">{{ item.year }} {{ item.make }} {{ item.model }}</p>
              </div>
              <div class="flex flex-col items-end gap-1 shrink-0">
                <v-chip :color="tierColor(item.tier)" size="x-small" variant="flat" class="font-semibold">
                  {{ item.tier }}
                </v-chip>
                <span class="text-xs font-bold" :class="tierTextColor(item.tier)">
                  {{ (item.probability * 100).toFixed(1) }}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { Doughnut } from 'vue-chartjs'
import { Chart as ChartJS, ArcElement, Title, Tooltip, Legend } from 'chart.js'
import { useMlFleetSummary, type VehiclePredictionSummary } from '@/composables/api/core/organization/useMlFleetSummary'
import { useTheme } from '@/composables/infrastructure/useTheme'
import { chartColors, chartTickColor, chartSurfaceColor } from '@/styles/colors'

ChartJS.register(ArcElement, Title, Tooltip, Legend)

const router = useRouter()
const { isDark } = useTheme()
const { fetchFleetPredictions } = useMlFleetSummary()

const isLoading = ref(true)
const fleetPredictions = ref<VehiclePredictionSummary[]>([])

const healthyCount = computed(() => fleetPredictions.value.filter((v) => v.tier === 'Healthy').length)
const attentionCount = computed(() => fleetPredictions.value.filter((v) => v.tier === 'Attention Needed').length)
const criticalCount = computed(() => fleetPredictions.value.filter((v) => v.tier === 'Maintenance Required').length)

const sortedByRisk = computed(() =>
  [...fleetPredictions.value].sort((a, b) => b.probability - a.probability),
)

function tierColor(tier: string) {
  if (tier === 'Healthy') return 'success'
  if (tier === 'Attention Needed') return 'warning'
  return 'error'
}

function tierTextColor(tier: string) {
  if (tier === 'Healthy') return 'text-emerald-600 dark:text-emerald-400'
  if (tier === 'Attention Needed') return 'text-amber-600 dark:text-amber-400'
  return 'text-red-600 dark:text-red-400'
}

function tierAvatarClass(tier: string) {
  if (tier === 'Healthy') return 'bg-emerald-500'
  if (tier === 'Attention Needed') return 'bg-amber-500'
  return 'bg-red-500'
}

const riskChartData = computed(() => ({
  labels: ['Healthy', 'Attention Needed', 'Maintenance Required'],
  datasets: [
    {
      data: [healthyCount.value, attentionCount.value, criticalCount.value],
      backgroundColor: [chartColors.success, chartColors.warning, chartColors.error],
      borderColor: chartSurfaceColor(isDark.value),
      borderWidth: 3,
      hoverOffset: 8,
    },
  ],
}))

const doughnutOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '60%',
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: {
        boxWidth: 12,
        padding: 16,
        font: { size: 12, family: 'Inter, sans-serif', weight: 500 as const },
        usePointStyle: true,
        color: chartTickColor(isDark.value),
      },
    },
  },
}))

onMounted(async () => {
  isLoading.value = true
  fleetPredictions.value = await fetchFleetPredictions()
  isLoading.value = false
})
</script>
