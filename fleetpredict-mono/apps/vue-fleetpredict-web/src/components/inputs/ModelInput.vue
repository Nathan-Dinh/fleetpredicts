<template>
  <v-text-field
    v-model="model"
    label="Model"
    placeholder="e.g., Camry"
    variant="outlined"
    density="comfortable"
    :rules="[required]"
    class="mb-2"
    v-bind="$attrs"
  />
</template>

<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})

const model = defineModel<string>({ required: true })

const required = (v: string) => !!v || 'Required'
</script>
