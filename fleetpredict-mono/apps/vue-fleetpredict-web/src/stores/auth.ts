import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

type UserProfile = {
  id: string
  first_name: string | null
  last_name: string | null
  organization_id: string
  role: string
}

export const useAuthStore = defineStore('auth', () => {
  const isAuthenticated = ref(false)
  const profile = ref<UserProfile | null>(null)
  const role = computed(() => profile.value?.role ?? null)
  const accessToken = ref<string | null>(null)
  const isLoading = ref(true)
  const error = ref<string | null>(null)
  const organizationName = ref<string | null>(null)

  return {
    isAuthenticated,
    profile,
    role,
    accessToken,
    isLoading,
    error,
    organizationName,
  }
})
