<template>
  <v-text-field
    v-model.number="model"
    label="Year"
    type="number"
    variant="outlined"
    density="comfortable"
    :rules="[required, validYear]"
    class="mb-2"
    v-bind="$attrs"
  />
</template>

<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})

const model = defineModel<number>({ required: true })

const required = (v: number) => !!v || v === 0 || 'Required'
const validYear = (v: number) => (v >= 1900 && v <= new Date().getFullYear() + 1) || 'Invalid year'
</script>
