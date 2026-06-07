/**
 * mlCompletionWorker - Background worker that drains ML completion messages.
 *
 * Lifecycle:
 *   - On boot, kicks off an unawaited BRPOP loop via fastify.mlCompletionQueue.consume.
 *     The loop runs for the lifetime of the process.
 *   - For each message: update the ml_predictions row to 'complete', then emit
 *     a fan-out event so any connected SSE clients can be notified.
 *   - On app close, queue.stop() (already wired in the redis plugin's onClose)
 *     causes the consume loop to exit cleanly.
 *
 * Depends on the redis plugin because that's where mlCompletionQueue, supabase
 * and predictionEmitter are decorated onto the fastify instance.
 */
import { FastifyPluginAsync } from 'fastify'
import fp from 'fastify-plugin'
import { mlPredictionRepository } from '../../domain/repositories/mlPredictionRepository.js'

const mlCompletionWorker: FastifyPluginAsync = async (fastify) => {
  const repo = mlPredictionRepository(fastify.supabase)

  // Fire-and-forget. The consume loop lives forever; awaiting it here would
  // block plugin registration and prevent the server from starting.
  void fastify.mlCompletionQueue.consume(async (msg) => {
    const { data, error } = await repo.updateComplete({
      predictionId: msg.predictionId,
      probability: msg.probability,
      prediction: msg.prediction,
      tier: msg.tier,
      features_encoded: msg.features_encoded,
    })

    if (error || !data) {
      // Most likely: the predictionId doesn't exist (row was deleted, or ML
      // sent stale data). Log and move on — retrying won't help.
      fastify.log.error({ err: error, msg }, 'failed to update ml_predictions')
      return
    }

    // Notify in-process SSE subscribers. This is a best-effort fan-out:
    // nothing is persisted, if no SSE clients are listening the event is lost
    // (which is fine - the DB row is already the source of truth).
    fastify.predictionEmitter.emit({
      predictionId: data.id,
      vehicleId: data.vehicle_id,
      organizationId: data.organization_id,
      status: 'complete',
      probability: data.probability,
      prediction: data.prediction,
      tier: data.tier,
      features_encoded: data.features_encoded,
    })
  })

  fastify.log.info('ml completion worker started')
}

export default fp(mlCompletionWorker, {
  name: 'mlCompletionWorker',
  // Must run after both plugins: redis gives us mlCompletionQueue + predictionEmitter,
  // supabase gives us fastify.supabase for the repository.
  dependencies: ['redis', 'supabase'],
})
