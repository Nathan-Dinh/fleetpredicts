<template>
  <v-select
    v-model="model"
    :items="statusOptions"
    label="Status"
    variant="outlined"
    density="comfortable"
    class="mb-2"
    v-bind="$attrs"
  />
</template>

<script setup lang="ts">
import type { VehicleStatus } from '@/types/vehicle'

defineOptions({
  inheritAttrs: false,
})

const model = defineModel<VehicleStatus>({ default: 'available' })

const statusOptions: { title: string; value: VehicleStatus }[] = [
  { title: 'Available', value: 'available' },
  { title: 'In Use', value: 'in_use' },
  { title: 'Maintenance', value: 'maintenance' },
  { title: 'Retired', value: 'retired' },
]
</script>
