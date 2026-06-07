<template>
  <v-text-field
    v-model="model"
    label="Vehicle Name"
    placeholder="e.g., Company Sedan"
    variant="outlined"
    density="comfortable"
    maxlength="50"
    counter
    :rules="[required, maxLength]"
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
const maxLength = (v: string) => !v || v.length <= 50 || 'Max 50 characters'
</script>
