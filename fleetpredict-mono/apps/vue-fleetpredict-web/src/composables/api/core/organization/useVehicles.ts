import { useApiRequestHandler } from '@/composables/api/useApiRequest'
import { useVehiclesStore } from '@/stores/vehicles'
import type { Vehicle, VehicleFilterParams, VehicleInput } from '@/types/vehicle'

interface ApiResponse<T> {
  success: boolean
  data: T
  total?: number
}

interface VinCheckResponse {
  success: boolean
  unique: boolean
}

export function useVehicles() {
  const store = useVehiclesStore()

  async function fetchVehicles(filters?: VehicleFilterParams) {
    store.isLoading = true
    store.error = null

    try {
      const params = new URLSearchParams()
      if (filters?.status) params.set('status', filters.status)
      if (filters?.make) params.set('make', filters.make)
      if (filters?.search) params.set('search', filters.search)
      if (filters?.sortBy) params.set('sortBy', filters.sortBy)
      if (filters?.sortOrder) params.set('sortOrder', filters.sortOrder)
      if (filters?.page != null) params.set('page', String(filters.page))
      if (filters?.itemsPerPage != null) params.set('itemsPerPage', String(filters.itemsPerPage))
      const query = params.toString()

      const { data, error: fetchError } = await useApiRequestHandler(`/vehicles${query ? `?${query}` : ''}`)
        .core().organization()
        .get<ApiResponse<Vehicle[]>>()

      if (fetchError) {
        store.error = fetchError.message
      } else if (data) {
        store.vehicles = data.data || []
        store.totalVehicles = data.total ?? data.data?.length ?? 0
      }
    } finally {
      store.isLoading = false
    }
  }

  async function fetchVehicle(vehicleId: string) {
    store.isLoading = true
    try {
      const { data, error: fetchError } = await useApiRequestHandler(`/vehicles/${vehicleId}`)
        .core().organization()
        .get<ApiResponse<Vehicle>>()
      return { data: data?.data ?? null, error: fetchError }
    } finally {
      store.isLoading = false
    }
  }

  async function createVehicle(input: VehicleInput) {
    const { data, error: fetchError } = await useApiRequestHandler('/vehicles', { body: input })
      .core().organization()
      .post<ApiResponse<Vehicle>>()

    if (!fetchError && data?.data) {
      store.vehicles = [...store.vehicles, data.data]
    }

    return { data: data?.data ?? null, error: fetchError }
  }

  async function updateVehicle(vehicleId: string, input: Partial<VehicleInput>) {
    const { data, error: fetchError } = await useApiRequestHandler(`/vehicles/${vehicleId}`, { body: input })
      .core().organization()
      .put<ApiResponse<Vehicle>>()

    if (!fetchError && data?.data) {
      store.vehicles = store.vehicles.map((v) => (v.id === vehicleId ? data.data! : v))
    }

    return { data: data?.data ?? null, error: fetchError }
  }

  async function updateVehicleStatus(vehicleId: string, status: Vehicle['status']) {
    const { error: fetchError } = await useApiRequestHandler(`/vehicles/${vehicleId}/status`, { body: { status } })
      .core().organization()
      .patch<ApiResponse<null>>()

    if (!fetchError) {
      const existing = store.vehicles.find((v) => v.id === vehicleId)
      if (existing) store.vehicles = store.vehicles.map((v) => (v.id === vehicleId ? { ...existing, status } : v))
    }

    return { error: fetchError }
  }

  async function deleteVehicle(vehicleId: string) {
    const { error: fetchError } = await useApiRequestHandler(`/vehicles/${vehicleId}`).core().organization().del<void>()

    if (!fetchError) {
      store.vehicles = store.vehicles.filter((v) => v.id !== vehicleId)
    }

    return { error: fetchError }
  }

  async function checkVinUnique(vin: string, excludeVehicleId?: string) {
    const params = new URLSearchParams({ vin })
    if (excludeVehicleId) params.set('excludeVehicleId', excludeVehicleId)

    const { data, error: fetchError } = await useApiRequestHandler(`/vehicles/check-vin?${params.toString()}`)
      .core().organization()
      .get<VinCheckResponse>()

    if (fetchError) {
      return { unique: false, error: fetchError }
    }

    return { unique: data?.unique ?? false, error: null }
  }

  async function load() {
    if (store.vehicles.length > 0) return
    await fetchVehicles()
  }

  return {
    load,
    fetchVehicles,
    fetchVehicle,
    createVehicle,
    updateVehicle,
    updateVehicleStatus,
    deleteVehicle,
    checkVinUnique,
  }
}
