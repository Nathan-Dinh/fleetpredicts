<template>
  <v-text-field
    v-model.number="model"
    label="Current Mileage"
    type="number"
    min="0"
    max="1000000"
    variant="outlined"
    density="comfortable"
    :rules="[maxMileage]"
    class="mb-2"
    v-bind="$attrs"
  />
</template>

<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})

const model = defineModel<number>({ default: 0 })

const maxMileage = (v: number) => v == null || v <= 1000000 || 'Mileage cannot exceed 1,000,000'
</script>
