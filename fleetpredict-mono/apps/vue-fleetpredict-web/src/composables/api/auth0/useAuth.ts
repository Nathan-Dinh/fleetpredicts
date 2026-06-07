import { computed } from 'vue'
import { useAuth0 } from '@auth0/auth0-vue'
import { useAuthStore } from '@/stores/auth'

export function useAuth() {
  const auth0 = useAuth0()
  const authStore = useAuthStore()

  function login() {
    auth0.loginWithRedirect()
  }

  function logout() {
    auth0.logout({ logoutParams: { returnTo: window.location.origin } })
  }

  return {
    login,
    logout,
    isLoading: computed(() => authStore.isLoading),
    error: computed(() => authStore.error),
  }
}
