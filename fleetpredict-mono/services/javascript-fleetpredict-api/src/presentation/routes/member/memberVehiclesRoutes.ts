import { FastifyPluginAsync } from 'fastify'
import { vehicleControllers } from '../../controllers/organizationVehiclesControllers.js'

const memberVehiclesRoutes: FastifyPluginAsync = async (fastify) => {
  const controllers = vehicleControllers(fastify)

  fastify.get<{ Params: { id: string } }>(
    '/vehicles/:id',
    controllers.fetchVehicle,
  )
}

export default memberVehiclesRoutes
