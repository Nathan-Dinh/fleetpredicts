import { FastifyPluginAsync } from 'fastify'
import { safetyCheckControllers } from '../../controllers/organizationSafetyChecksControllers.js'

const memberSafetyChecksRoutes: FastifyPluginAsync = async (fastify) => {
  const controllers = safetyCheckControllers(fastify)

  fastify.get<{ Params: { vehicleId: string } }>(
    '/vehicles/:vehicleId/safety-checks',
    controllers.fetchSafetyChecks,
  )
}

export default memberSafetyChecksRoutes
