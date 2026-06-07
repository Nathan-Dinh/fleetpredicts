import { ref } from 'vue'
import { useApiRequestHandler } from '@/composables/api/useApiRequest'
import type {
  MaintenanceRecord,
  CreateMaintenanceRecordDto,
  UpdateMaintenanceRecordDto,
} from '@/types/maintenanceRecord'

interface ApiResponse<T> {
  success: boolean
  data: T
}

export function useMaintenanceRecords() {
  const maintenanceRecords = ref<MaintenanceRecord[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  async function fetchMaintenanceRecords(vehicleId: string) {
    isLoading.value = true
    error.value = null

    const { data, error: fetchError } = await useApiRequestHandler(`/maintenance-records?vehicleId=${vehicleId}`)
      .core().organization()
      .get<ApiResponse<MaintenanceRecord[]>>()

    if (fetchError) {
      error.value = fetchError.message
    } else if (data) {
      maintenanceRecords.value = data.data || []
    }

    isLoading.value = false
  }

  async function createMaintenanceRecord(dto: CreateMaintenanceRecordDto) {
    const { data, error: fetchError } = await useApiRequestHandler('/maintenance-records', { body: dto })
      .core().organization()
      .post<ApiResponse<MaintenanceRecord>>()

    if (!fetchError && data?.data) {
      maintenanceRecords.value = [data.data, ...maintenanceRecords.value]
    }

    return { data: data?.data ?? null, error: fetchError }
  }

  async function updateMaintenanceRecord(id: string, dto: UpdateMaintenanceRecordDto) {
    const { data, error: fetchError } = await useApiRequestHandler(`/maintenance-records/${id}`, { body: dto })
      .core().organization()
      .put<ApiResponse<MaintenanceRecord>>()

    if (!fetchError && data?.data) {
      maintenanceRecords.value = maintenanceRecords.value.map((r) => (r.id === id ? { ...r, ...data.data } : r))
    }

    return { data: data?.data ?? null, error: fetchError }
  }

  async function deleteMaintenanceRecord(id: string) {
    const { error: fetchError } = await useApiRequestHandler(`/maintenance-records/${id}`).core().organization().del<void>()

    if (!fetchError) {
      maintenanceRecords.value = maintenanceRecords.value.filter((r) => r.id !== id)
    }

    return { error: fetchError }
  }

  return {
    maintenanceRecords,
    isLoading,
    error,
    fetchMaintenanceRecords,
    createMaintenanceRecord,
    updateMaintenanceRecord,
    deleteMaintenanceRecord,
  }
}
