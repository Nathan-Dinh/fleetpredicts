import { useApiRequestHandler } from '@/composables/api/useApiRequest'
import { useTripsStore } from '@/stores/trips'
import type { Trip } from '@/types/trip'

interface ApiResponse<T> {
  success: boolean
  data: T
  total?: number
}

export type MemberTripFilterParams = {
  dateFrom?: string
  dateTo?: string
  search?: string
  sortBy?: string
  sortOrder?: string
  page?: number
  itemsPerPage?: number
}

export function useMemberTrips() {
  const store = useTripsStore()

  async function fetchMemberTrips(filters?: MemberTripFilterParams) {
    store.isLoading = true
    store.error = null

    try {
      const params = new URLSearchParams()
      if (filters) {
        if (filters.dateFrom) params.set('dateFrom', filters.dateFrom)
        if (filters.dateTo) params.set('dateTo', filters.dateTo)
        if (filters.search) params.set('search', filters.search)
        if (filters.sortBy) params.set('sortBy', filters.sortBy)
        if (filters.sortOrder) params.set('sortOrder', filters.sortOrder)
        if (filters.page != null) params.set('page', String(filters.page))
        if (filters.itemsPerPage != null) params.set('itemsPerPage', String(filters.itemsPerPage))
      }

      const query = params.toString()
      const { data, error: fetchError } = await useApiRequestHandler(`/trips${query ? `?${query}` : ''}`)
        .core().member()
        .get<ApiResponse<Trip[]>>()

      if (fetchError) {
        store.error = fetchError.message
      } else if (data) {
        store.trips = data.data || []
        store.totalTrips = data.total ?? data.data?.length ?? 0
      }
    } finally {
      store.isLoading = false
    }
  }

  async function fetchMemberTrip(tripId: string) {
    const { data, error: fetchError } = await useApiRequestHandler(`/trips/${tripId}`)
      .core().member()
      .get<ApiResponse<Trip>>()
    return { data: data?.data ?? null, error: fetchError }
  }

  return { fetchMemberTrips, fetchMemberTrip }
}
