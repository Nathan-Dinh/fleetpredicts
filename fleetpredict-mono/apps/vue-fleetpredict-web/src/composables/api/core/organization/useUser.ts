import { useApiRequestHandler } from '@/composables/api/useApiRequest'

export interface User {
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
  total?: number
}

interface UserFilterParams {
  search?: string
  role?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  page?: number
  itemsPerPage?: number
}

type UserUpdateInput = Partial<Pick<User, 'role' | 'first_name' | 'last_name'>>

export function useUser() {
  async function fetchUsers(filters?: UserFilterParams) {
    const params = new URLSearchParams()
    if (filters?.search) params.set('search', filters.search)
    if (filters?.role) params.set('role', filters.role)
    if (filters?.sortBy) params.set('sortBy', filters.sortBy)
    if (filters?.sortOrder) params.set('sortOrder', filters.sortOrder)
    if (filters?.page != null) params.set('page', String(filters.page))
    if (filters?.itemsPerPage != null) params.set('itemsPerPage', String(filters.itemsPerPage))
    const query = params.toString()

    return useApiRequestHandler(`/users${query ? `?${query}` : ''}`).core().get<ApiResponse<User[]>>()
  }

  async function fetchUser(id: string) {
    return useApiRequestHandler(`/users/${id}`).core().get<ApiResponse<User>>()
  }

  async function updateUser(id: string, body: UserUpdateInput) {
    return useApiRequestHandler(`/users/${id}`, { body }).core().put<ApiResponse<User>>()
  }

  async function deleteUser(id: string) {
    return useApiRequestHandler(`/users/${id}`).core().del<void>()
  }

  return { fetchUsers, fetchUser, updateUser, deleteUser }
}
