import { useApiRequestHandler } from '@/composables/api/useApiRequest'
import type { MaintenanceType } from '@/types/maintenanceType'

interface ApiResponse<T> {
  success: boolean
  data: T
}

export function useMaintenanceTypes() {
  const maintenanceTypes = ref<MaintenanceType[]>([])
  const isLoading = ref(false)

  async function fetchMaintenanceTypes() {
    if (maintenanceTypes.value.length > 0) return

    isLoading.value = true
    const { data } = await useApiRequestHandler('/maintenance-types').core().get<ApiResponse<MaintenanceType[]>>()

    if (data) {
      maintenanceTypes.value = data.data || []
    }

    isLoading.value = false
  }

  return { maintenanceTypes, isLoading, fetchMaintenanceTypes }
}
