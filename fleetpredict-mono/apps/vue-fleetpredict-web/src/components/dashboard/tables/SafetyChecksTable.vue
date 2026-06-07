<template>
  <v-data-table
    :items="items"
    :headers="SAFETY_CHECK_TABLE_HEADERS"
    :loading="loading"
    items-per-page="5"
    class="elevation-0 bg-transparent"
  >
    <template #item.completed_at="{ item }">
      <span class="text-sm text-slate-700 dark:text-slate-300">
        {{ formatSafetyCheckDate(item.completed_at) }}
      </span>
    </template>
    <template #item.passed="{ item }">
      <span class="text-sm font-semibold text-slate-800 dark:text-slate-200">
        {{ item.checked_items.length }} / {{ item.total_items }}
      </span>
    </template>
    <template #item.status="{ item }">
      <v-chip
        :color="item.checked_items.length === item.total_items ? 'success' : 'warning'"
        size="small"
        variant="tonal"
        class="font-semibold"
      >
        <v-icon
          :icon="item.checked_items.length === item.total_items ? 'mdi-check-circle' : 'mdi-alert'"
          size="14"
          class="mr-1"
        />
        {{ item.checked_items.length === item.total_items ? 'All Passed' : 'Issues Found' }}
      </v-chip>
    </template>
    <template #item.mechanic_name="{ item }">
      <span class="text-sm text-slate-700 dark:text-slate-300">{{ item.mechanic_name || '—' }}</span>
    </template>
    <template #item.mechanic_license="{ item }">
      <span class="text-sm font-mono text-slate-600 dark:text-slate-400">{{ item.mechanic_license || '—' }}</span>
    </template>
    <template #loading>
      <v-skeleton-loader type="table-row@5" />
    </template>

    <template #no-data>
      <div class="flex flex-col items-center justify-center py-10 text-center">
        <v-icon icon="mdi-shield-outline" size="40" color="grey-lighten-1" class="mb-3" />
        <p class="text-sm font-semibold text-slate-600 dark:text-slate-300">No safety checks yet</p>
      </div>
    </template>
  </v-data-table>
</template>

<script setup lang="ts">
import type { SafetyCheck } from '@/types/safetyCheck'
import { formatDateTime as formatSafetyCheckDate } from '@/utils/dateFormatters'
import { SAFETY_CHECK_TABLE_HEADERS } from '@/constants/tableHeaders'

defineProps<{ items: SafetyCheck[]; loading?: boolean }>()
</script>
