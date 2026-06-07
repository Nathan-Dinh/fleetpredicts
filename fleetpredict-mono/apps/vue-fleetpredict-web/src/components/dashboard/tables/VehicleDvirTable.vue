<template>
  <v-data-table
    :items="items"
    :headers="DVIR_REPORT_TABLE_HEADERS"
    :loading="loading"
    items-per-page="5"
    class="elevation-0 bg-transparent"
    :row-props="() => ({ class: 'cursor-pointer' })"
    @click:row="(_event: Event, { item }: { item: VehicleDvirReport }) => router.push({ name: 'dashboard-trip-detail', params: { id: item.id } })"
  >
    <template #item.date="{ item }">
      <span class="text-sm text-slate-700 dark:text-slate-300">
        {{ formatDate(item.date) }}
      </span>
    </template>
    <template #item.purpose="{ item }">
      <span class="text-sm text-slate-700 dark:text-slate-300">
        {{ item.purpose }}
      </span>
    </template>
    <template #item.driver="{ item }">
      <span class="text-sm text-slate-700 dark:text-slate-300">
        {{ item.driver ? `${item.driver.first_name} ${item.driver.last_name}` : '—' }}
      </span>
    </template>
    <template #item.tire_status="{ item }">
      <v-chip
        :color="item.dvir_reports.tire_status ? 'success' : 'error'"
        size="small"
        variant="tonal"
        class="font-semibold"
      >
        <v-icon
          :icon="item.dvir_reports.tire_status ? 'mdi-check-circle' : 'mdi-close-circle'"
          size="14"
          class="mr-1"
        />
        {{ item.dvir_reports.tire_status ? 'Pass' : 'Fail' }}
      </v-chip>
    </template>
    <template #item.brake_status="{ item }">
      <v-chip
        :color="item.dvir_reports.brake_status ? 'success' : 'error'"
        size="small"
        variant="tonal"
        class="font-semibold"
      >
        <v-icon
          :icon="item.dvir_reports.brake_status ? 'mdi-check-circle' : 'mdi-close-circle'"
          size="14"
          class="mr-1"
        />
        {{ item.dvir_reports.brake_status ? 'Pass' : 'Fail' }}
      </v-chip>
    </template>
    <template #item.battery_status="{ item }">
      <v-chip
        :color="item.dvir_reports.battery_status ? 'success' : 'error'"
        size="small"
        variant="tonal"
        class="font-semibold"
      >
        <v-icon
          :icon="item.dvir_reports.battery_status ? 'mdi-check-circle' : 'mdi-close-circle'"
          size="14"
          class="mr-1"
        />
        {{ item.dvir_reports.battery_status ? 'Pass' : 'Fail' }}
      </v-chip>
    </template>
    <template #item.completed_at="{ item }">
      <span class="text-sm text-slate-700 dark:text-slate-300">
        {{ item.dvir_reports.completed_at ? formatDateTime(item.dvir_reports.completed_at) : '—' }}
      </span>
    </template>
    <template #loading>
      <v-skeleton-loader type="table-row@5" />
    </template>
    <template #no-data>
      <div class="flex flex-col items-center justify-center py-10 text-center">
        <v-icon icon="mdi-clipboard-check-outline" size="40" color="grey-lighten-1" class="mb-3" />
        <p class="text-sm font-semibold text-slate-600 dark:text-slate-300">No inspection logs yet</p>
      </div>
    </template>
  </v-data-table>
</template>

<script setup lang="ts">
import type { VehicleDvirReport } from '@/composables/api/core/organization/useDvirReports'
import { formatDate, formatDateTime } from '@/utils/dateFormatters'
import { DVIR_REPORT_TABLE_HEADERS } from '@/constants/tableHeaders'

defineProps<{ items: VehicleDvirReport[]; loading?: boolean }>()

const router = useRouter()
</script>
