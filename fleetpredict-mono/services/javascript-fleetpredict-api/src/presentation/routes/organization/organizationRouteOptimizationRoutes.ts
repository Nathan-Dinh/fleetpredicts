import { FastifyPluginAsync } from 'fastify'
import { routeOptimizationController } from '../../controllers/organizationRouteOptimizationController.js'
import { OPTIMIZE_ROUTE_SCHEMA } from '../../schema/organizationRouteOptimizationSchema.js'

const orgRouteOptimizationRoutes: FastifyPluginAsync = async (fastify) => {
  const controllers = routeOptimizationController(fastify)

  fastify.post('/routes/optimize', { schema: OPTIMIZE_ROUTE_SCHEMA }, controllers.optimizeRoute)
}

export default orgRouteOptimizationRoutes
