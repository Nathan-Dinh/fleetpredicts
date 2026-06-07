/**
 * Organization ML Prediction Routes
 *
 * Three endpoints:
 *   - GET  /vehicles/:vehicleId/prediction       -> latest stored prediction for a vehicle
 *   - POST /vehicles/:vehicleId/prediction       -> re-run the prediction pipeline
 *   - GET  /predictions/stream                   -> SSE stream of prediction updates
 *
 * The old synchronous GET /vehicles/:vehicleId/predict was removed — all
 * predictions now happen asynchronously via the vehicle-created event pipeline.
 */
import { FastifyPluginAsync } from 'fastify'
import { mlPredictionReadController } from '../../controllers/organizationMlPredictionReadController.js'
import { mlPredictionSseController } from '../../controllers/organizationMlPredictionSseController.js'
import {
  GET_LATEST_PREDICTION_SCHEMA,
  RECALCULATE_PREDICTION_SCHEMA,
} from '../../schema/organizationMlPredictionSchema.js'

const orgMlPredictionRoutes: FastifyPluginAsync = async (fastify) => {
  const readControllers = mlPredictionReadController(fastify)
  const sseControllers = mlPredictionSseController(fastify)

  fastify.get<{ Params: { vehicleId: string } }>(
    '/vehicles/:vehicleId/prediction',
    { schema: GET_LATEST_PREDICTION_SCHEMA },
    readControllers.getLatest,
  )

  fastify.post<{ Params: { vehicleId: string } }>(
    '/vehicles/:vehicleId/prediction',
    { schema: RECALCULATE_PREDICTION_SCHEMA },
    readControllers.recalculate,
  )

  // No schema on the SSE route — it's a long-lived stream, not a JSON response,
  // so Fastify's schema serialization isn't meaningful here.
  fastify.get('/predictions/stream', sseControllers.stream)
}

export default orgMlPredictionRoutes
