import { useNotificationStore } from '@/stores/notification'
import type { NotificationType } from '@/stores/notification'

let notificationId = 0
let timeoutId: ReturnType<typeof setTimeout> | null = null

export function useNotification() {
  const store = useNotificationStore()

  function show(message: string, type: NotificationType = 'info', timeout: number = 5000) {
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
    }

    notificationId++
    store.notification = {
      id: notificationId,
      message,
      type,
      timeout,
    }
    store.isVisible = true

    if (timeout > 0) {
      timeoutId = setTimeout(() => {
        dismiss()
      }, timeout)
    }
  }

  function dismiss() {
    store.isVisible = false

    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
    }

    setTimeout(() => {
      store.notification = null
    }, 300)
  }

  function success(message: string, timeout?: number) {
    show(message, 'success', timeout)
  }

  function error(message: string, timeout?: number) {
    show(message, 'error', timeout)
  }

  function warning(message: string, timeout?: number) {
    show(message, 'warning', timeout)
  }

  function info(message: string, timeout?: number) {
    show(message, 'info', timeout)
  }

  return {
    show,
    dismiss,
    success,
    error,
    warning,
    info,
  }
}
