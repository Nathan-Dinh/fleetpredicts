/**
 * Fastify JSON Schemas for ML prediction routes.
 * The old sync-predict schema was removed along with its controller.
 */

/** GET /vehicles/:vehicleId/prediction — validates UUID param */
export const GET_LATEST_PREDICTION_SCHEMA = {
  params: {
    type: 'object',
    required: ['vehicleId'],
    properties: { vehicleId: { type: 'string', format: 'uuid' } },
  },
}

/** POST /vehicles/:vehicleId/prediction — same shape; no body */
export const RECALCULATE_PREDICTION_SCHEMA = {
  params: {
    type: 'object',
    required: ['vehicleId'],
    properties: { vehicleId: { type: 'string', format: 'uuid' } },
  },
}
