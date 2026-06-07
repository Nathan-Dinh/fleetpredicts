<template>
  <v-btn
    :to="to"
    variant="text"
    class="back-btn"
    prepend-icon="mdi-arrow-left"
  >
    {{ label }}
  </v-btn>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    to?: string
    label?: string
  }>(),
  {
    to: '/',
    label: 'Back',
  }
)
</script>

<style scoped>
.back-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
}
</style>
