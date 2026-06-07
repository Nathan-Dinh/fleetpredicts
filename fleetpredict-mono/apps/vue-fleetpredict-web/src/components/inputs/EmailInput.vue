<template>
  <BaseInput
    v-model="model"
    label="Email"
    type="email"
    prepend-inner-icon="mdi-email-outline"
    autocomplete="email"
    required
    v-bind="$attrs"
  />
</template>

<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})

const model = defineModel<string>({ required: true })
</script>
