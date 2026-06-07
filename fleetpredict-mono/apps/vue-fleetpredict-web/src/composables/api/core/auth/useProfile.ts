import { ref } from 'vue'
import { useApiRequestHandler } from '@/composables/api/useApiRequest'
import { useNotification } from '@/composables/infrastructure/useNotification'
import { useAuthStore } from '@/stores/auth'
import type { AuthUser } from './useAuthMe'

interface ApiResponse<T> {
  success: boolean
  data: T
}

export function useProfile() {
  const loading = ref(false)
  const notification = useNotification()
  const authStore = useAuthStore()

  const firstName = ref(authStore.profile?.first_name ?? '')
  const lastName = ref(authStore.profile?.last_name ?? '')

  async function updateMe() {
    loading.value = true

    const { data, error } = await useApiRequestHandler('/users/me', {
      body: { first_name: firstName.value, last_name: lastName.value },
    })
      .core()
      .auth()
      .put<ApiResponse<AuthUser>>()

    loading.value = false

    if (error) {
      notification.error('Failed to update profile')
    } else if (data) {
      if (authStore.profile) {
        authStore.profile.first_name = data.data.first_name
        authStore.profile.last_name = data.data.last_name
      }
      notification.success('Profile updated successfully')
    }
  }

  return { firstName, lastName, loading, updateMe }
}
