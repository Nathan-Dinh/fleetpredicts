import { FastifyPluginAsync } from 'fastify'
import type { WrappedBody } from '../../../domain/dto/wrappedBodyDto.js'
import {
  vehicleControllers,
  type CreateVehicleDto,
  type UpdateVehicleDto,
  type UpdateVehicleStatusDto,
} from '../../controllers/organizationVehiclesControllers.js'
import {
  CREATE_VEHICLE_SCHEMA,
  UPDATE_VEHICLE_SCHEMA,
  UPDATE_STATUS_SCHEMA,
  FETCH_VEHICLE_SCHEMA,
  DELETE_VEHICLE_SCHEMA,
  FETCH_VEHICLES_SCHEMA,
  CHECK_VIN_SCHEMA,
} from '../../schema/organizationVehiclesSchema.js'

const vehiclesRoutes: FastifyPluginAsync = async (fastify) => {
  const controllers = vehicleControllers(fastify)

  fastify.get<{
    Querystring: {
      status?: string
      make?: string
      search?: string
      sortBy?: string
      sortOrder?: string
      page?: string
      itemsPerPage?: string
    }
  }>('/vehicles', { schema: FETCH_VEHICLES_SCHEMA }, controllers.fetchVehicles)

  fastify.get<{ Params: { id: string } }>(
    '/vehicles/:id',
    { schema: FETCH_VEHICLE_SCHEMA },
    controllers.fetchVehicle,
  )

  fastify.post<{ Body: WrappedBody<CreateVehicleDto> }>(
    '/vehicles',
    {
      schema: CREATE_VEHICLE_SCHEMA,
    },
    controllers.createVehicle,
  )

  fastify.put<{ Params: { id: string }; Body: WrappedBody<UpdateVehicleDto> }>(
    '/vehicles/:id',
    {
      schema: UPDATE_VEHICLE_SCHEMA,
    },
    controllers.updateVehicle,
  )

  fastify.patch<{ Params: { id: string }; Body: WrappedBody<UpdateVehicleStatusDto> }>(
    '/vehicles/:id/status',
    {
      schema: UPDATE_STATUS_SCHEMA,
    },
    controllers.updateVehicleStatus,
  )

  fastify.delete<{ Params: { id: string } }>(
    '/vehicles/:id',
    {
      schema: DELETE_VEHICLE_SCHEMA,
    },
    controllers.deleteVehicle,
  )

  fastify.get<{ Querystring: { vin: string; excludeVehicleId?: string } }>(
    '/vehicles/check-vin',
    { schema: CHECK_VIN_SCHEMA },
    controllers.checkVinUnique,
  )
}

export default vehiclesRoutes
