<template>
  <v-data-table
    :items="items"
    :headers="MAINTENANCE_SCHEDULE_HEADERS"
    :loading="loading"
    density="comfortable"
    class="elevation-0 bg-transparent"
    items-per-page="5"
  >
    <template #loading>
      <v-skeleton-loader type="table-row@5" />
    </template>

    <template #item.name="{ item }">
      <span class="font-bold text-slate-900 dark:text-white">{{ item.name }}</span>
    </template>
    <template #item.last_maintenance_date="{ item }">
      <span v-if="item.last_maintenance_date" class="text-sm">{{ formatDate(item.last_maintenance_date) }}</span>
      <span v-else class="text-xs text-gray-400">N/A</span>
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
    <template #item.status="{ item }">
      <v-chip :color="statusColor(item.status)" size="small" variant="flat" class="font-semibold">
        {{ formatStatus(item.status) }}
      </v-chip>
    </template>
    <template #item.current_mileage="{ item }">
      <span class="font-semibold dark:text-white">{{ item.current_mileage.toLocaleString() }} mi</span>
    </template>
  </v-data-table>
</template>

<script setup lang="ts">
import type { VehicleStatus } from '@/types/vehicle'
import { statusColor, formatStatus } from '@/utils/vehicleFormatters'
import { formatDate } from '@/utils/dateFormatters'
import { MAINTENANCE_SCHEDULE_HEADERS } from '@/constants/tableHeaders'

interface MaintenanceItem {
  name: string
  last_maintenance_date: string | null
  next_maintenance_due: string | null
  status: VehicleStatus
  current_mileage: number
}

defineProps<{ items: MaintenanceItem[]; loading?: boolean }>()

function maintenanceDueColor(dateStr: string) {
  const dueDate = new Date(dateStr)
  const diffDays = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return 'error'
  if (diffDays <= 7) return 'warning'
  return 'success'
}
</script>
