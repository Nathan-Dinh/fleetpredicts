import { useApiRequestHandler } from '@/composables/api/useApiRequest'
import { useTripsStore } from '@/stores/trips'
import type { Trip, TripInput, TripFilterParams } from '@/types/trip'

interface ApiResponse<T> {
  success: boolean
  data: T
  total?: number
}

export function useTrips() {
  const store = useTripsStore()

  async function fetchTrips(filters?: TripFilterParams) {
    store.isLoading = true
    store.error = null

    try {
      const params = new URLSearchParams()
      if (filters) {
        if (filters.dateFrom) params.set('dateFrom', filters.dateFrom)
        if (filters.dateTo) params.set('dateTo', filters.dateTo)
        if (filters.vehicleId) params.set('vehicleId', filters.vehicleId)
        if (filters.driverId) params.set('driverId', filters.driverId)
        if (filters.search) params.set('search', filters.search)
        if (filters.sortBy) params.set('sortBy', filters.sortBy)
        if (filters.sortOrder) params.set('sortOrder', filters.sortOrder)
        if (filters.page != null) params.set('page', String(filters.page))
        if (filters.itemsPerPage != null) params.set('itemsPerPage', String(filters.itemsPerPage))
      }

      const query = params.toString()
      const { data, error: fetchError } = await useApiRequestHandler(`/trips${query ? `?${query}` : ''}`)
        .core().organization()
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

  async function createTrip(input: TripInput) {
    const { data, error: fetchError } = await useApiRequestHandler('/trips', { body: input })
      .core().organization()
      .post<ApiResponse<Trip>>()

    if (!fetchError && data?.data) {
      store.trips = [data.data, ...store.trips]
    }

    return { data: data?.data ?? null, error: fetchError }
  }

  async function updateTrip(tripId: string, input: Partial<TripInput>) {
    const { data, error: fetchError } = await useApiRequestHandler(`/trips/${tripId}`, { body: input })
      .core().organization()
      .put<ApiResponse<Trip>>()

    if (!fetchError && data?.data) {
      store.trips = store.trips.map((t) => (t.id === tripId ? data.data! : t))
    }

    return { data: data?.data ?? null, error: fetchError }
  }

  async function fetchTrip(tripId: string) {
    const { data, error: fetchError } = await useApiRequestHandler(`/trips/${tripId}`)
      .core().organization()
      .get<ApiResponse<Trip>>()

    return { data: data?.data ?? null, error: fetchError }
  }

  async function deleteTrip(tripId: string) {
    const { error: fetchError } = await useApiRequestHandler(`/trips/${tripId}`).core().organization().del<void>()

    if (!fetchError) {
      store.trips = store.trips.filter((t) => t.id !== tripId)
    }

    return { error: fetchError }
  }

  return {
    fetchTrips,
    fetchTrip,
    createTrip,
    updateTrip,
    deleteTrip,
  }
}
