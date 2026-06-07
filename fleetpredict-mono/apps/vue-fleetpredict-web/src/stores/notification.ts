import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type NotificationType = 'success' | 'error' | 'warning' | 'info'

export interface Notification {
  id: number
  message: string
  type: NotificationType
  timeout: number
}

export const useNotificationStore = defineStore('notification', () => {
  const notification = ref<Notification | null>(null)
  const isVisible = ref(false)

  const color = computed(() => {
    if (!notification.value) return 'info'
    const colorMap: Record<NotificationType, string> = {
      success: 'success',
      error: 'error',
      warning: 'warning',
      info: 'info',
    }
    return colorMap[notification.value.type]
  })

  function dismiss() {
    isVisible.value = false
    notification.value = null
  }

  return {
    notification,
    isVisible,
    color,
    dismiss,
  }
})
