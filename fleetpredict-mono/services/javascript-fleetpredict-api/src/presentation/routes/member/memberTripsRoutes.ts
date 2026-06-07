import { FastifyPluginAsync } from 'fastify'
import { tripControllers } from '../../controllers/organizationTripsControllers.js'

const memberTripsRoutes: FastifyPluginAsync = async (fastify) => {
  const controllers = tripControllers(fastify)

  fastify.get<{
    Querystring: {
      dateFrom?: string
      dateTo?: string
      search?: string
      sortBy?: string
      sortOrder?: string
      page?: string
      itemsPerPage?: string
    }
  }>('/trips', controllers.fetchMemberTrips)

  fastify.get<{ Params: { id: string } }>(
    '/trips/:id',
    controllers.fetchTrip,
  )
}

export default memberTripsRoutes
