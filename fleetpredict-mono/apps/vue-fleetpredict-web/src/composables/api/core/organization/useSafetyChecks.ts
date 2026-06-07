import { ref } from 'vue'
import { useApiRequestHandler } from '@/composables/api/useApiRequest'
import type { SafetyCheck, SafetyCheckInput } from '@/types/safetyCheck'

interface ApiResponse<T> {
  success: boolean
  data: T
}

export function useSafetyChecks() {
  const safetyChecks = ref<SafetyCheck[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  async function fetchSafetyChecks(vehicleId: string) {
    isLoading.value = true
    error.value = null

    const { data, error: fetchError } = await useApiRequestHandler(`/vehicles/${vehicleId}/safety-checks`)
      .core().organization()
      .get<ApiResponse<SafetyCheck[]>>()

    if (fetchError) {
      error.value = fetchError.message
    } else if (data) {
      safetyChecks.value = data.data || []
    }

    isLoading.value = false
  }

  async function createSafetyCheck(vehicleId: string, input: SafetyCheckInput) {
    const { data, error: fetchError } = await useApiRequestHandler(`/vehicles/${vehicleId}/safety-checks`, {
      body: input,
    })
      .core().organization()
      .post<ApiResponse<SafetyCheck>>()

    if (!fetchError && data?.data) {
      safetyChecks.value = [data.data, ...safetyChecks.value]
    }

    return { data: data?.data ?? null, error: fetchError }
  }

  async function deleteSafetyCheck(safetyCheckId: string) {
    const { error: fetchError } = await useApiRequestHandler(`/safety-checks/${safetyCheckId}`).core().organization().del<void>()

    if (!fetchError) {
      safetyChecks.value = safetyChecks.value.filter((c) => c.id !== safetyCheckId)
    }

    return { error: fetchError }
  }

  return {
    safetyChecks,
    isLoading,
    error,
    fetchSafetyChecks,
    createSafetyCheck,
    deleteSafetyCheck,
  }
}
