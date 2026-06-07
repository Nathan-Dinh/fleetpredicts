<template>
  <div class="mb-4">
    <div class="flex items-center justify-between mb-2">
      <p class="text-sm font-semibold">Check Engine Lights</p>
      <v-btn size="small" variant="tonal" color="primary" class="text-none" prepend-icon="mdi-plus" @click="addLight">
        Add Light
      </v-btn>
    </div>
    <div v-if="!lights?.length" class="text-sm text-gray-400 mb-2">No check engine lights added.</div>
    <CheckEngineLightRow
      v-for="(light, index) in lights"
      :key="index"
      :light="light"
      @update="updateLight(index, $event)"
      @remove="removeLight(index)"
    />
  </div>
</template>

<script setup lang="ts">
import type { CheckEngineLight } from '@/types/vehicle'
import CheckEngineLightRow from './CheckEngineLightRow.vue'

const lights = defineModel<CheckEngineLight[] | undefined>({ default: () => [] })

const addLight = () => (lights.value = [...(lights.value ?? []), { name: '', severity: 'amber' }])

const updateLight = (index: number, value: CheckEngineLight) =>
  (lights.value = (lights.value ?? []).map((l, i) => (i === index ? value : l)))

const removeLight = (index: number) => (lights.value = (lights.value ?? []).filter((_, i) => i !== index))
</script>
