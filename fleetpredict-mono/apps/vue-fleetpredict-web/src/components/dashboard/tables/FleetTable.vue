<template>
  <v-data-table-server
    :items="items"
    :items-length="totalItems"
    :headers="DASHBOARD_VEHICLE_HEADER"
    :loading="loading"
    items-per-page="10"
    class="fleet-table elevation-0 bg-transparent flex-1 min-h-0 flex! flex-col!"
    @update:options="emit('update:options', $event)"
  >
    <template #item.name="{ item }">
      <div
        class="flex items-center gap-3 py-3 max-w-55 cursor-pointer group"
        @click="router.push({ name: 'dashboard-vehicle-detail', params: { id: item.id } })"
      >
        <div
          class="w-10 h-10 rounded-sm flex items-center justify-center text-white font-bold shadow-md shrink-0"
          :class="getVehicleAvatarClass(item.status)"
        >
          {{ item.name.charAt(0) }}
        </div>
        <span
          class="font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-150"
          >{{ item.name }}</span
        >
      </div>
    </template>

    <template #item.vin="{ item }">
      <span class="font-mono text-xs text-slate-600 dark:text-slate-300">{{ item.vin || 'N/A' }}</span>
    </template>

    <template #item.make="{ item }">
      <span class="text-sm dark:text-white">{{ item.make }}</span>
    </template>

    <template #item.model="{ item }">
      <span class="text-sm dark:text-white">{{ item.model }}</span>
    </template>

    <template #item.year="{ item }">
      <span class="text-sm dark:text-white">{{ item.year }}</span>
    </template>

    <template #item.license_plate="{ item }">
      <div class="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-700 rounded-sm">
        <v-icon icon="mdi-card-text" size="16" color="grey" />
        <span class="font-mono text-sm font-semibold text-slate-700 dark:text-slate-200">{{ item.license_plate }}</span>
      </div>
    </template>

    <template #item.status="{ item }">
      <v-select
        :model-value="item.status"
        :items="STATUS_OPTIONS"
        item-value="value"
        item-title="title"
        density="compact"
        hide-details
        variant="outlined"
        class="min-w-32.5!"
        @update:model-value="(val) => emit('status-change', item.id, val)"
      />
    </template>

    <template #item.current_mileage="{ item }">
      <div class="flex items-center gap-2">
        <v-icon icon="mdi-speedometer" size="18" color="grey" />
        <span class="font-semibold dark:text-white">{{ item.current_mileage.toLocaleString() }}</span>
        <span class="text-gray-400 dark:text-gray-500 text-sm">mi</span>
      </div>
    </template>

    <template #item.next_maintenance_due="{ item }">
      <v-chip
        v-if="item.next_maintenance_due"
        :color="maintenanceDueColor(item.next_maintenance_due)"
        size="small"
        variant="tonal"
        class="font-semibold"
      >
        {{ formatDate(item.next_maintenance_due) }}
      </v-chip>
      <span v-else class="text-xs text-gray-400">N/A</span>
    </template>

    <template #item.safety_check_current="{ item }">
      <v-chip
        v-if="item.safety_check_current"
        size="small"
        variant="tonal"
        color="success"
        prepend-icon="mdi-check-circle"
      >
        Current
      </v-chip>
      <v-chip v-else size="small" variant="tonal" color="error" prepend-icon="mdi-alert-circle"> Overdue </v-chip>
    </template>

    <template #item.actions="{ item }">
      <div class="flex items-center gap-1 max-sm:gap-0">
        <v-btn
          icon="mdi-eye"
          size="small"
          variant="text"
          class="hover:bg-blue-50! hover:text-blue-600! dark:hover:bg-blue-900/30! max-sm:min-w-11! max-sm:min-h-11!"
          @click="router.push({ name: 'dashboard-vehicle-detail', params: { id: item.id } })"
        />
      </div>
    </template>

    <template #loading>
      <v-skeleton-loader type="table-row@10" />
    </template>

    <template #no-data>
      <div class="flex flex-col items-center justify-center py-16 text-center">
        <div
          class="w-24 h-24 rounded-full bg-linear-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center mb-6"
        >
          <v-icon icon="mdi-car-off" size="48" color="grey-lighten-1" />
        </div>
        <p class="text-xl font-bold text-gray-700 dark:text-gray-200 mb-2">No vehicles found</p>
        <p class="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-xs">
          {{
            hasFilters
              ? 'Try adjusting your filters to see more results'
              : 'Add your first vehicle to start managing your fleet'
          }}
        </p>
        <v-btn
          v-if="!hasFilters && canManage"
          color="primary"
          prepend-icon="mdi-plus"
          class="text-none shadow-lg! shadow-blue-500/25!"
          rounded="sm"
          @click="emit('onboard-vehicle')"
        >
          Onboard Your First Vehicle
        </v-btn>
        <v-btn
          v-else
          variant="tonal"
          prepend-icon="mdi-filter-off"
          class="text-none"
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
import type { Vehicle, VehicleStatus } from '@/types/vehicle'
import { getVehicleAvatarClass } from '@/utils/vehicleFormatters'
import { formatDate } from '@/utils/dateFormatters'
import { STATUS_OPTIONS } from '@/constants/dashboardVehiclesConstants'
import { DASHBOARD_VEHICLE_HEADER } from '@/constants/tableHeaders'

defineProps<{
  items: Vehicle[]
  totalItems: number
  loading: boolean
  hasFilters: boolean
  canManage: boolean
}>()

const emit = defineEmits<{
  'update:options': [options: any]
  'status-change': [vehicleId: string, status: VehicleStatus]
  'clear-filters': []
  'onboard-vehicle': []
}>()

const router = useRouter()

function maintenanceDueColor(dateStr: string) {
  const dueDate = new Date(dateStr)
  const diffDays = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return 'error'
  if (diffDays <= 7) return 'warning'
  return 'success'
}
</script>
