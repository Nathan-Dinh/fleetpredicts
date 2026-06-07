<template>
  <v-text-field
    v-model="model"
    label="License Plate"
    variant="outlined"
    density="comfortable"
    maxlength="10"
    :rules="[required, format]"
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
const format = (v: string) => !v || /^[A-Za-z0-9 -]{1,10}$/.test(v) || 'Only letters, numbers, spaces, and hyphens allowed'
</script>
