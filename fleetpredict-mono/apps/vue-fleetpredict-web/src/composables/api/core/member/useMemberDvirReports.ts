import { useApiRequestHandler } from '@/composables/api/useApiRequest'
import type { DvirReport, DvirReportInput, DvirReportUpdateInput } from '@/composables/api/core/organization/useDvirReports'

interface ApiResponse<T> {
  success: boolean
  data: T
}

export function useMemberDvirReports() {
  async function createDvirReport(input: DvirReportInput) {
    const { data, error: fetchError } = await useApiRequestHandler('/dvir-reports', { body: input })
      .core().member()
      .post<ApiResponse<DvirReport>>()

    return { data: data?.data ?? null, error: fetchError }
  }

  async function updateDvirReport(dvirId: string, input: DvirReportUpdateInput) {
    const { data, error: fetchError } = await useApiRequestHandler(`/dvir-reports/${dvirId}`, { body: input })
      .core().member()
      .put<ApiResponse<DvirReport>>()

    return { data: data?.data ?? null, error: fetchError }
  }

  return {
    createDvirReport,
    updateDvirReport,
  }
}
