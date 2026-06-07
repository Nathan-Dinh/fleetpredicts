import { useApiRequestHandler } from '@/composables/api/useApiRequest'

export interface AuthUser {
  id: string
  user_id: string
  organization_id: string
  email: string
  first_name: string | null
  last_name: string | null
  role: string
  created_at: string
}

interface ApiResponse<T> {
  success: boolean
  data: T
}

export function useAuthMe() {
  async function fetchMe() {
    return useApiRequestHandler('/users/me').core().auth().get<ApiResponse<AuthUser>>()
  }

  return { fetchMe }
}
