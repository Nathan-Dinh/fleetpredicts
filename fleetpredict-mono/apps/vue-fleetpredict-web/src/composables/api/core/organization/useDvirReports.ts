import { useApiRequestHandler } from '@/composables/api/useApiRequest'

interface DvirReport {
  id: string
  trip_id: string
  tire_status: boolean
  brake_status: boolean
  battery_status: boolean
}

interface DvirReportInput {
  trip_id: string
  tire_status?: boolean
  brake_status?: boolean
  battery_status?: boolean
}

interface DvirReportUpdateInput {
  tire_status?: boolean
  brake_status?: boolean
  battery_status?: boolean
}

interface VehicleDvirReport {
  id: string
  date: string
  purpose: string
  distance_miles: number
  driver: { first_name: string; last_name: string } | null
  dvir_reports: {
    id: string
    tire_status: boolean
    brake_status: boolean
    battery_status: boolean
    completed_at: string | null
  }
}

interface ApiResponse<T> {
  success: boolean
  data: T
}

export type { DvirReport, DvirReportInput, DvirReportUpdateInput, VehicleDvirReport }

export function useDvirReports() {
  async function fetchDvirReport(tripId: string) {
    const { data, error: fetchError } = await useApiRequestHandler(`/dvir-reports/trip/${tripId}`)
      .core().organization()
      .get<ApiResponse<DvirReport | null>>()

    return { data: data?.data ?? null, error: fetchError }
  }

  async function createDvirReport(input: DvirReportInput) {
    const { data, error: fetchError } = await useApiRequestHandler('/dvir-reports', { body: input })
      .core().organization()
      .post<ApiResponse<DvirReport>>()

    return { data: data?.data ?? null, error: fetchError }
  }

  async function updateDvirReport(dvirId: string, input: DvirReportUpdateInput) {
    const { data, error: fetchError } = await useApiRequestHandler(`/dvir-reports/${dvirId}`, { body: input })
      .core().organization()
      .put<ApiResponse<DvirReport>>()

    return { data: data?.data ?? null, error: fetchError }
  }

  async function fetchDvirReportsByVehicle(vehicleId: string) {
    const { data, error: fetchError } = await useApiRequestHandler(`/dvir-reports/vehicle/${vehicleId}`)
      .core().organization()
      .get<ApiResponse<VehicleDvirReport[]>>()

    return { data: data?.data ?? [], error: fetchError }
  }

  return {
    fetchDvirReport,
    fetchDvirReportsByVehicle,
    createDvirReport,
    updateDvirReport,
  }
}
