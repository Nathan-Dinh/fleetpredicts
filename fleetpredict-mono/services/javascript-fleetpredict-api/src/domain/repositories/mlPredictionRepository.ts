/**
 * mlPredictionRepository - Data access for the ml_predictions table.
 *
 * Lifecycle of a row:
 *   1. insertPending  - called by the vehicle-create service the moment a
 *                       vehicle is inserted. Row starts with status='pending'
 *                       and no prediction data.
 *   2. updateComplete - called by the ml completion worker after it BRPOPs a
 *                       message from Redis. Fills in probability/prediction/
 *                       tier/features_encoded and flips status to 'complete'.
 *   3. updateFailed   - called by the vehicle-create service's fire-and-forget
 *                       task if feature collection or the Redis publish itself
 *                       throws (ML-side failures don't reach here).
 *
 * getLatestByVehicle is what the GET /vehicles/:id/prediction endpoint calls
 * to return the current status to the frontend.
 */
import type { SupabaseClient } from '@supabase/supabase-js'

export function mlPredictionRepository(supabase: SupabaseClient) {
  /** Create a new pending row. Returns {data, error} so the service can grab data.id. */
  async function insertPending(input: { vehicleId: string; organizationId: string }) {
    return supabase
      .from('ml_predictions')
      .insert({
        vehicle_id: input.vehicleId,
        organization_id: input.organizationId,
        status: 'pending',
      })
      .select()
      .single()
  }

  /** Flip a pending row to complete and fill in the scoring output. */
  async function updateComplete(input: {
    predictionId: string
    probability: number
    prediction: number
    tier: string
    features_encoded: Record<string, number>
  }) {
    return supabase
      .from('ml_predictions')
      .update({
        status: 'complete',
        probability: input.probability,
        prediction: input.prediction,
        tier: input.tier,
        features_encoded: input.features_encoded,
        completed_at: new Date().toISOString(),
      })
      .eq('id', input.predictionId)
      .select()
      .single()
  }

  /** Mark a row failed (e.g. feature collection threw before publishing to Redis). */
  async function updateFailed(input: { predictionId: string; errorMessage: string }) {
    return supabase
      .from('ml_predictions')
      .update({
        status: 'failed',
        error_message: input.errorMessage,
        completed_at: new Date().toISOString(),
      })
      .eq('id', input.predictionId)
  }

  /** Fetch the newest prediction for a vehicle (what the read endpoint serves). */
  async function getLatestByVehicle(vehicleId: string, organizationId: string) {
    return supabase
      .from('ml_predictions')
      .select('*')
      .eq('vehicle_id', vehicleId)
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
  }

  return { insertPending, updateComplete, updateFailed, getLatestByVehicle }
}
