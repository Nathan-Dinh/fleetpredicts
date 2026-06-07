<template>
  <div class="min-h-0 flex flex-col p-4! max-sm:p-2 overflow-y-auto">
    <!-- Back nav -->
    <div class="flex justify-end align-middle">
      <v-btn
        variant="text"
        prepend-icon="mdi-arrow-left"
        class="text-none text-slate-600 dark:text-slate-300 mb-2!"
        :to="{ name: 'member-home' }"
      >
        Back to Home
      </v-btn>
    </div>

    <!-- Loading skeleton -->
    <template v-if="isLoading">
      <div class="flex flex-col gap-4">
        <v-skeleton-loader type="card" class="rounded-sm" />
        <v-skeleton-loader type="card" class="rounded-sm" />
      </div>
    </template>

    <!-- Vehicle not found -->
    <template v-else-if="!vehicle">
      <div class="flex-1 flex flex-col items-center justify-center text-center py-20">
        <div class="w-24 h-24 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-6">
          <v-icon icon="mdi-car-off" size="48" color="grey-lighten-1" />
        </div>
        <p class="text-xl font-bold text-slate-700 dark:text-slate-200 mb-2">Vehicle not found</p>
        <p class="text-sm text-slate-500 dark:text-slate-400 mb-6">
          The vehicle you're looking for doesn't exist or may have been removed.
        </p>
        <v-btn
          color="primary"
          prepend-icon="mdi-arrow-left"
          class="text-none"
          rounded="sm"
          :to="{ name: 'member-home' }"
        >
          Back to Home
        </v-btn>
      </div>
    </template>

    <!-- Vehicle detail content -->
    <template v-else>
      <!-- Header card -->
      <div
        class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 p-6! mb-4 shrink-0 transition-colors duration-300"
      >
        <div class="flex items-start justify-between gap-4 max-sm:flex-col">
          <div class="flex items-center gap-4">
            <div
              class="w-16 h-16 rounded-sm flex items-center justify-center text-white font-bold text-2xl shadow-lg shrink-0"
              :class="getVehicleAvatarClass(vehicle.status)"
            >
              {{ vehicle.name.charAt(0) }}
            </div>
            <div>
              <h1 class="text-2xl max-sm:text-xl font-black text-slate-900 dark:text-white leading-tight">
                {{ vehicle.name }}
              </h1>
              <p class="text-xs text-slate-400 dark:text-slate-500 mt-1">Added {{ formatDate(vehicle.created_at) }}</p>
            </div>
          </div>
          <v-chip :color="statusColor(vehicle.status)" size="default" variant="flat" class="font-semibold shrink-0">
            <v-icon :icon="statusIcon(vehicle.status)" size="16" class="mr-1" />
            {{ formatStatus(vehicle.status) }}
          </v-chip>
        </div>

        <!-- Vehicle details strip -->
        <div class="flex flex-wrap gap-x-6 gap-y-3 mt-4! pt-4! border-t border-slate-200/70 dark:border-slate-700/70">
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Make</p>
            <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">{{ vehicle.make }}</p>
          </div>
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Model</p>
            <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">{{ vehicle.model }}</p>
          </div>
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Year</p>
            <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">{{ vehicle.year }}</p>
          </div>
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">
              License Plate
            </p>
            <div class="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-sm">
              <v-icon icon="mdi-card-text" size="14" color="grey" />
              <span class="font-mono text-sm font-semibold text-slate-700 dark:text-slate-200">{{
                vehicle.license_plate
              }}</span>
            </div>
          </div>
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">VIN</p>
            <span
              v-if="vehicle.vin"
              class="font-mono text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-700/50 px-2 py-1 rounded"
              >{{ vehicle.vin }}</span
            >
            <span v-else class="text-sm text-slate-400 dark:text-slate-500">Not provided</span>
          </div>
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Mileage</p>
            <div class="flex items-center gap-1.5">
              <v-icon icon="mdi-speedometer" size="18" color="blue-grey" />
              <span class="text-sm font-black text-slate-900 dark:text-white">{{
                vehicle.current_mileage.toLocaleString()
              }}</span>
              <span class="text-xs text-slate-400 dark:text-slate-500">mi</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Safety Checks -->
      <div
            class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 transition-colors duration-300 mt-2"
          >
            <div class="flex items-center gap-4 p-5! border-b border-slate-200/50 dark:border-slate-700/50">
              <div
                class="w-9 h-9 rounded-sm bg-linear-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md shadow-green-500/30"
              >
                <v-icon icon="mdi-shield-check" size="20" color="white" />
              </div>
              <div>
                <h2 class="text-sm font-bold text-slate-900 dark:text-white">Safety Checks</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400">Vehicle inspection history</p>
              </div>
            </div>
            <SafetyChecksTable :items="safetyChecks" :loading="isLoading" />
          </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useMemberVehicle } from '@/composables/api/core/member/useMemberVehicle'
import { useVehiclesStore } from '@/stores/vehicles'
import { storeToRefs } from 'pinia'
import { statusColor, formatStatus, getVehicleAvatarClass } from '@/utils/vehicleFormatters'
import { formatDate } from '@/utils/dateFormatters'
import type { Vehicle, VehicleStatus } from '@/types/vehicle'
import type { SafetyCheck } from '@/types/safetyCheck'
import SafetyChecksTable from '@/components/dashboard/tables/SafetyChecksTable.vue'

const route = useRoute()
const { fetchMemberVehicle, fetchMemberSafetyChecks } = useMemberVehicle()
const { isLoading } = storeToRefs(useVehiclesStore())

const vehicle = ref<Vehicle | null>(null)
const safetyChecks = ref<SafetyCheck[]>([])


onMounted(async () => {
  const vehicleId = route.params.id as string
  const { data } = await fetchMemberVehicle(vehicleId)
  vehicle.value = data

  await fetchMemberSafetyChecks(vehicleId)
})

function statusIcon(status: VehicleStatus) {
  const iconMap: Record<VehicleStatus, string> = {
    available: 'mdi-check-circle',
    in_use: 'mdi-steering',
    maintenance: 'mdi-wrench',
    retired: 'mdi-archive',
  }
  return iconMap[status]
}

</script>
