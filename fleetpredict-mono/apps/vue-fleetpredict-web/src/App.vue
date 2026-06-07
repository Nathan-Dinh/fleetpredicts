<template>
  <div v-if="authStore.isLoading" class="d-flex align-center justify-center" style="height: 100vh;">
    <v-progress-circular indeterminate color="primary" size="48" />
  </div>
  <router-view v-else />
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
</script>
