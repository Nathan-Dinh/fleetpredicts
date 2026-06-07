import { useApiRequestHandler } from '@/composables/api/useApiRequest'

export type MlPredictionStatus = 'pending' | 'complete' | 'failed'

export interface MlFeaturesEncoded {
  Mileage: number
  Vehicle_Age: number
  Service_History: number
  Maintenance_History: number
  Tire_Condition: number
  Brake_Condition: number
  Battery_Status: number
}

export interface MlPrediction {
  id: string
  vehicle_id: string
  status: MlPredictionStatus
  probability: number | null
  prediction: number | null
  tier: string | null
  features_encoded: MlFeaturesEncoded | null
  error_message: string | null
  created_at: string
  completed_at: string | null
}

interface ApiResponse<T> {
  success: boolean
  data: T
}

export function useMlPrediction() {
  async function fetchPrediction(
    vehicleId: string,
  ): Promise<{ data: MlPrediction | null; notFound: boolean; error: Error | null }> {
    const { data, error } = await useApiRequestHandler(`/vehicles/${vehicleId}/prediction`)
      .core()
      .organization()
      .get<ApiResponse<MlPrediction>>()

    // The API throws 404 for vehicles with no ml_predictions row yet (legacy
    // vehicles from before the async pipeline shipped). Treat that as an empty
    // state rather than a hard error so the UI can show a "Generate" button.
    if (error?.message.startsWith('404')) return { data: null, notFound: true, error: null }
    if (error) return { data: null, notFound: false, error }

    return { data: data?.data ?? null, notFound: false, error: null }
  }

  async function recalculatePrediction(vehicleId: string): Promise<{ error: Error | null }> {
    // Server returns 202 Accepted with an empty body — no payload to parse.
    // We care only about success/failure so the UI can flip to pending.
    const { error } = await useApiRequestHandler(`/vehicles/${vehicleId}/prediction`)
      .core()
      .organization()
      .post<ApiResponse<null>>()

    return { error }
  }

  return { fetchPrediction, recalculatePrediction }
}
