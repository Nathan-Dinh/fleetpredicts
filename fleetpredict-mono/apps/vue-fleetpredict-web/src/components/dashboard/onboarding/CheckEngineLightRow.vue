<template>
  <div class="flex gap-3 mb-2">
    <v-select
      :model-value="light.name"
      :items="checkEngineLightOptions"
      label="Warning Light"
      density="compact"
      :rules="[required]"
      class="flex-1"
      @update:model-value="$emit('update', { ...light, name: $event })"
    />

    <v-btn-toggle
      :model-value="light.severity"
      mandatory
      density="compact"
      variant="outlined"
      divided
      @update:model-value="$emit('update', { ...light, severity: $event })"
    >
      <v-btn value="amber" size="small" :color="light.severity === 'amber' ? 'amber-darken-2' : undefined">
        Amber
      </v-btn>
      <v-btn value="red" size="small" :color="light.severity === 'red' ? 'red' : undefined"> Red </v-btn>
    </v-btn-toggle>

    <v-btn icon="mdi-close" size="x-small" variant="text" color="error" @click="$emit('remove')" />
  </div>
</template>

<script setup lang="ts">
import type { CheckEngineLight } from '@/types/vehicle'

defineProps<{
  light: CheckEngineLight
}>()

defineEmits<{
  update: [value: CheckEngineLight]
  remove: []
}>()

const checkEngineLightOptions = [
  'Check Engine',
  'Oil Pressure',
  'Battery',
  'Coolant Temperature',
  'Transmission',
  'ABS',
  'Airbag',
  'Tire Pressure (TPMS)',
  'Brake System',
  'Power Steering',
  'EPC (Electronic Power Control)',
  'Catalytic Converter',
  'O2 Sensor',
]

const required = (v: string | number) => !!v || v === 0 || 'Required'
</script>
