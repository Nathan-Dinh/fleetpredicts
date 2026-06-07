/**
 * Controller for ml_predictions.
 * Replaces the old synchronous GET /predict endpoint - the frontend now asks
 * for the latest stored prediction (which may be pending, complete, or failed)
 * rather than triggering a fresh one, and can POST to re-run the pipeline.
 */
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { mlPredictionRepository } from '../../domain/repositories/mlPredictionRepository.js'
import { vehiclesService } from '../../application/services/organizationVehiclesServices.js'
import { getOrganizationId } from '../../application/shared/getOrganizationId.js'

export function mlPredictionReadController(fastify: FastifyInstance) {
  const repo = mlPredictionRepository(fastify.supabase)
  const service = vehiclesService(fastify)

  /** GET /vehicles/:vehicleId/prediction — latest prediction (any status) for a vehicle */
  async function getLatest(
    request: FastifyRequest<{ Params: { vehicleId: string } }>,
    reply: FastifyReply,
  ) {
    // Resolve the user's org so we can scope the query and let RLS enforce isolation.
    const organizationId = await getOrganizationId(fastify.supabase, request.user!.sub)

    const { data, error } = await repo.getLatestByVehicle(request.params.vehicleId, organizationId)

    if (error) throw fastify.appErrors.internal(error.message)

    // maybeSingle returns null (not an error) when no row exists — happens for
    // vehicles created before this feature shipped, or when the pending insert
    // failed. Treat as 404 so the frontend can render an empty state.
    if (!data) throw fastify.appErrors.notFound('No prediction found for this vehicle')

    return reply.send({ success: true, data })
  }

  /** POST /vehicles/:vehicleId/prediction — re-run the prediction pipeline */
  async function recalculate(
    request: FastifyRequest<{ Params: { vehicleId: string } }>,
    reply: FastifyReply,
  ) {
    const { error } = await service.recalculatePrediction(request.params.vehicleId, request.user!.sub)

    if (error) throw fastify.appErrors.notFound('Vehicle not found')

    // 202 Accepted: we've scheduled the work, but no result yet. Frontend
    // should listen on the SSE stream or poll GET /prediction for the outcome.
    return reply.status(202).send({ success: true })
  }

  return { getLatest, recalculate }
}
