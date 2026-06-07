import { useApiRequestHandler } from '@/composables/api/useApiRequest'
import { useVehiclesStore } from '@/stores/vehicles'
import type { Vehicle } from '@/types/vehicle'
import type { SafetyCheck } from '@/types/safetyCheck'
import type { MaintenanceRecord } from '@/types/maintenanceRecord'
import type { MaintenanceType } from '@/types/maintenanceType'

interface ApiResponse<T> {
  success: boolean
  data: T
}

export function useMemberVehicle() {
  const store = useVehiclesStore()

  async function fetchMemberVehicle(vehicleId: string) {
    store.isLoading = true
    try {
      const { data, error: fetchError } = await useApiRequestHandler(`/vehicles/${vehicleId}`)
        .core().member()
        .get<ApiResponse<Vehicle>>()
      return { data: data?.data ?? null, error: fetchError }
    } finally {
      store.isLoading = false
    }
  }

  async function fetchMemberSafetyChecks(vehicleId: string) {
    const { data, error: fetchError } = await useApiRequestHandler(`/vehicles/${vehicleId}/safety-checks`)
      .core().member()
      .get<ApiResponse<SafetyCheck[]>>()
    return { data: data?.data ?? [], error: fetchError }
  }

  async function fetchMemberMaintenanceRecords(vehicleId: string) {
    const { data, error: fetchError } = await useApiRequestHandler(`/maintenance-records?vehicleId=${vehicleId}`)
      .core().member()
      .get<ApiResponse<MaintenanceRecord[]>>()
    return { data: data?.data ?? [], error: fetchError }
  }

  async function fetchMemberMaintenanceTypes() {
    const { data, error: fetchError } = await useApiRequestHandler('/maintenance-types')
      .core().member()
      .get<ApiResponse<MaintenanceType[]>>()
    return { data: data?.data ?? [], error: fetchError }
  }

  return {
    fetchMemberVehicle,
    fetchMemberSafetyChecks,
    fetchMemberMaintenanceRecords,
    fetchMemberMaintenanceTypes,
  }
}
