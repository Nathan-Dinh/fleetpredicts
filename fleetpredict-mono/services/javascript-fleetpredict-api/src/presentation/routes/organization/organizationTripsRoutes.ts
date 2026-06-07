import { FastifyPluginAsync } from 'fastify'
import { WrappedBody } from '../../../domain/dto/wrappedBodyDto.js'
import {
  tripControllers,
  type CreateTripDto,
  type UpdateTripDto,
} from '../../controllers/organizationTripsControllers.js'
import {
  CREATE_TRIP_SCHEMA,
  UPDATE_TRIP_SCHEMA,
  DELETE_TRIP_SCHEMA,
  FETCH_TRIP_SCHEMA,
  FETCH_TRIPS_SCHEMA,
} from '../../schema/organizationTripsSchema.js'

const orgTripsRoutes: FastifyPluginAsync = async (fastify) => {
  const controllers = tripControllers(fastify)

  fastify.get<{ Params: { id: string } }>(
    '/trips/:id',
    { schema: FETCH_TRIP_SCHEMA },
    controllers.fetchTrip,
  )

  fastify.get<{
    Querystring: {
      dateFrom?: string
      dateTo?: string
      vehicleId?: string
      driverId?: string
      search?: string
      sortBy?: string
      sortOrder?: string
      page?: string
      itemsPerPage?: string
    }
  }>('/trips', { schema: FETCH_TRIPS_SCHEMA }, controllers.fetchTrips)

  fastify.post<{ Body: WrappedBody<CreateTripDto> }>(
    '/trips',
    {
      schema: CREATE_TRIP_SCHEMA,
    },
    controllers.createTrip,
  )

  fastify.put<{ Params: { id: string }; Body: WrappedBody<UpdateTripDto> }>(
    '/trips/:id',
    {
      schema: UPDATE_TRIP_SCHEMA,
    },
    controllers.updateTrip,
  )

  fastify.delete<{ Params: { id: string } }>(
    '/trips/:id',
    {
      schema: DELETE_TRIP_SCHEMA,
    },
    controllers.deleteTrip,
  )
}

export default orgTripsRoutes
