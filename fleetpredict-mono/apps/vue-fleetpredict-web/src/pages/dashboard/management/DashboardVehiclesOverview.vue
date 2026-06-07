<template>
  <div>
    <!-- Tab Content -->
    <v-tabs-window v-model="activeTab">
      <!-- Overview Tab -->
      <v-tabs-window-item value="overview">
        <!-- Stats Row -->
        <div class="grid grid-cols-4 gap-4 mb-6 max-lg:grid-cols-2 max-sm:grid-cols-1">
          <div
            class="group relative bg-linear-to-br from-blue-500 to-blue-600 rounded-sm p-5! overflow-hidden shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-1 transition-all duration-300 cursor-default"
          >
            <div class="relative flex items-center gap-4">
              <div class="w-14 h-14 rounded-sm bg-white/20 backdrop-blur flex items-center justify-center">
                <v-icon icon="mdi-car-multiple" size="28" color="white" />
              </div>
              <div class="flex flex-col">
                <span class="text-xs font-bold text-white/70 uppercase tracking-wider">Total Vehicles</span>
                <span class="text-3xl font-black text-white leading-tight">{{ vehicles.length }}</span>
              </div>
            </div>
          </div>

          <div
            class="group relative bg-linear-to-br from-emerald-500 to-emerald-600 rounded-sm p-5! overflow-hidden shadow-lg shadow-emerald-500/20 hover:shadow-xl hover:shadow-emerald-500/30 hover:-translate-y-1 transition-all duration-300 cursor-default"
          >
            <div class="relative flex items-center gap-4">
              <div class="w-14 h-14 rounded-sm bg-white/20 backdrop-blur flex items-center justify-center">
                <v-icon icon="mdi-check-circle" size="28" color="white" />
              </div>
              <div class="flex flex-col">
                <span class="text-xs font-bold text-white/70 uppercase tracking-wider">Available</span>
                <span class="text-3xl font-black text-white leading-tight">{{ availableCount }}</span>
              </div>
            </div>
          </div>

          <div
            class="group relative bg-linear-to-br from-sky-500 to-sky-600 rounded-sm p-5! overflow-hidden shadow-lg shadow-sky-500/20 hover:shadow-xl hover:shadow-sky-500/30 hover:-translate-y-1 transition-all duration-300 cursor-default"
          >
            <div class="relative flex items-center gap-4">
              <div class="w-14 h-14 rounded-sm bg-white/20 backdrop-blur flex items-center justify-center">
                <v-icon icon="mdi-car-clock" size="28" color="white" />
              </div>
              <div class="flex flex-col">
                <span class="text-xs font-bold text-white/70 uppercase tracking-wider">In Use</span>
                <span class="text-3xl font-black text-white leading-tight">{{ inUseCount }}</span>
              </div>
            </div>
          </div>

          <div
            class="group relative bg-linear-to-br from-red-500 to-rose-600 rounded-sm p-5! overflow-hidden shadow-lg shadow-red-500/20 hover:shadow-xl hover:shadow-red-500/30 hover:-translate-y-1 transition-all duration-300 cursor-default"
          >
            <div class="relative flex items-center gap-4">
              <div class="w-14 h-14 rounded-sm bg-white/20 backdrop-blur flex items-center justify-center">
                <v-icon icon="mdi-wrench" size="28" color="white" />
              </div>
              <div class="flex flex-col">
                <span class="text-xs font-bold text-white/70 uppercase tracking-wider">Maintenance</span>
                <span class="text-3xl font-black text-white leading-tight">{{ maintenanceCount }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Main Content Grid -->
        <div class="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
          <!-- Status Breakdown Chart -->
          <div
            class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 overflow-hidden transition-colors duration-300"
          >
            <div class="flex items-center gap-3 p-5! pb-0">
              <div
                class="w-10 h-10 rounded-sm bg-linear-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-md"
              >
                <v-icon icon="mdi-chart-donut" size="22" color="white" />
              </div>
              <div>
                <h2 class="text-base font-bold text-slate-900 dark:text-white">Status Breakdown</h2>
                <p class="text-xs text-gray-500 dark:text-gray-400">Vehicle distribution by status</p>
              </div>
            </div>
            <div class="p-5!">
              <div v-if="vehicles.length > 0" class="h-64 flex items-center justify-center">
                <Doughnut :data="statusChartData" :options="doughnutOptions" />
              </div>
              <div v-else class="flex flex-col items-center justify-center py-12 text-center">
                <v-icon icon="mdi-chart-donut" size="48" color="grey-lighten-1" class="mb-4" />
                <p class="text-sm text-gray-500 dark:text-gray-400">No vehicles to display</p>
              </div>
            </div>
          </div>

          <!-- Recently Added Vehicles -->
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
                <h2 class="text-base font-bold text-slate-900 dark:text-white">Recently Added</h2>
                <p class="text-xs text-gray-500 dark:text-gray-400">Latest vehicles in your fleet</p>
              </div>
            </div>
            <div class="p-5!">
              <div v-if="recentVehicles.length > 0" class="flex flex-col gap-3">
                <div
                  v-for="vehicle in recentVehicles"
                  :key="vehicle.id"
                  class="group flex items-center gap-3 p-4! rounded-sm border border-slate-200/50 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50/50 dark:bg-slate-800/50 transition-all duration-200 hover:shadow-md"
                >
                  <div
                    class="w-10 h-10 rounded-sm flex items-center justify-center text-white font-bold shadow-md shrink-0"
                    :class="getVehicleAvatarClass(vehicle.status)"
                  >
                    {{ vehicle.name.charAt(0) }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="font-bold text-slate-900 dark:text-white truncate">{{ vehicle.name }}</span>
                      <v-chip :color="statusColor(vehicle.status)" size="x-small" variant="flat" class="font-semibold">
                        {{ formatStatus(vehicle.status) }}
                      </v-chip>
                    </div>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {{ vehicle.year }} {{ vehicle.make }} {{ vehicle.model }}
                    </p>
                  </div>
                  <div class="text-right shrink-0">
                    <p class="text-xs text-gray-400 dark:text-gray-500">{{ formatDateShort(vehicle.created_at) }}</p>
                  </div>
                </div>
              </div>
              <div v-else class="flex flex-col items-center justify-center py-12 text-center">
                <div
                  class="w-16 h-16 rounded-full bg-linear-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center mb-4"
                >
                  <v-icon icon="mdi-car-off" size="32" color="grey-lighten-1" />
                </div>
                <p class="text-sm font-semibold text-gray-600 dark:text-gray-300">No vehicles yet</p>
                <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">Onboard your first vehicle to get started</p>
              </div>
            </div>
          </div>
        </div>
      </v-tabs-window-item>

    </v-tabs-window>
  </div>
</template>

<script setup lang="ts">
import { Doughnut } from 'vue-chartjs'
import { Chart as ChartJS, ArcElement, Title, Tooltip, Legend } from 'chart.js'
import { useVehicles } from '@/composables/api/core/organization/useVehicles'
import { useTheme } from '@/composables/infrastructure/useTheme'
import { useVehiclesStore } from '@/stores/vehicles'
import { storeToRefs } from 'pinia'
import { statusColor, formatStatus, getVehicleAvatarClass } from '@/utils/vehicleFormatters'
import { formatDateMonthDay as formatDateShort } from '@/utils/dateFormatters'
import { chartColors, chartTickColor, chartSurfaceColor } from '@/styles/colors'

ChartJS.register(ArcElement, Title, Tooltip, Legend)

const { fetchVehicles } = useVehicles()
const { vehicles } = storeToRefs(useVehiclesStore())
const { isDark } = useTheme()

const activeTab = ref('overview')

const availableCount = computed(() => vehicles.value.filter((v) => v.status === 'available').length)
const inUseCount = computed(() => vehicles.value.filter((v) => v.status === 'in_use').length)
const maintenanceCount = computed(() => vehicles.value.filter((v) => v.status === 'maintenance').length)
const retiredCount = computed(() => vehicles.value.filter((v) => v.status === 'retired').length)

const recentVehicles = computed(() => {
  return [...vehicles.value]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)
})

const statusChartData = computed(() => ({
  labels: ['Available', 'In Use', 'Maintenance', 'Retired'],
  datasets: [
    {
      data: [availableCount.value, inUseCount.value, maintenanceCount.value, retiredCount.value],
      backgroundColor: [chartColors.success, chartColors.warning, chartColors.error, chartColors.neutral],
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
  await fetchVehicles()
})
</script>
