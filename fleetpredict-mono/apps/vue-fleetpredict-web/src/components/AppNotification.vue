<template>
  <v-snackbar
    v-model="isVisible"
    :color="color"
    :timeout="-1"
    location="bottom right"
    rounded="lg"
    elevation="4"
  >
    <div class="d-flex align-center">
      <v-icon class="mr-3" :icon="icon" />
      <span>{{ notification?.message }}</span>
    </div>

    <template #actions>
      <v-btn variant="text" icon="mdi-close" size="small" @click="dismiss" />
    </template>
  </v-snackbar>
</template>

<script setup lang="ts">
import { useNotificationStore } from '@/stores/notification'
import { computed } from 'vue'

const store = useNotificationStore()

const isVisible = computed({
  get: () => store.isVisible,
  set: (value: boolean) => {
    if (!value) store.dismiss()
  },
})

const notification = computed(() => store.notification)
const color = computed(() => store.color)

const icon = computed(() => {
  if (!notification.value) return 'mdi-information'
  const iconMap: Record<string, string> = {
    success: 'mdi-check-circle',
    error: 'mdi-alert-circle',
    warning: 'mdi-alert',
    info: 'mdi-information',
  }
  return iconMap[notification.value.type]
})

function dismiss() {
  store.dismiss()
}
</script>
