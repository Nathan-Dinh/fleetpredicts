import { watch } from 'vue'
import type { Auth0Plugin } from '@auth0/auth0-vue'
import { useAuthStore } from '@/stores/auth'
import { useAuthMe } from '@/composables/api/core/auth/useAuthMe'
import { useApiRequestHandler } from '@/composables/api/useApiRequest'

export function initAuth(auth0: Auth0Plugin) {
  const authStore = useAuthStore()

  async function handleAuthStateChange([isAuth, loading]: [boolean, boolean]) {
    if (loading) return

    if (isAuth && auth0.user.value?.sub) {
      try {
        authStore.accessToken = await auth0.getAccessTokenSilently()
      } catch {
        await auth0.loginWithRedirect()
        return
      }
      authStore.isAuthenticated = true

      const { data: res, error: fetchError } = await useAuthMe().fetchMe()

      if (fetchError) authStore.error = fetchError.message
      else if (res?.data) authStore.profile = res.data

      const { data: orgRes } = await useApiRequestHandler('/current')
        .core()
        .organization()
        .get<{ success: boolean; data: { id: string; name: string } }>()
      if (orgRes?.data) authStore.organizationName = orgRes.data.name
    } else {
      authStore.isAuthenticated = false
      authStore.accessToken = null
      authStore.profile = null
      authStore.organizationName = null
      authStore.error = null
    }

    authStore.isLoading = false
  }

  watch([() => auth0.isAuthenticated.value, () => auth0.isLoading.value], handleAuthStateChange, { immediate: true })
}
