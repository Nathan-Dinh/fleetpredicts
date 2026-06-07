import { FastifyPluginAsync } from 'fastify'
import type {
  CreateMaintenanceRecordDto,
  UpdateMaintenanceRecordDto,
} from '../../../domain/dto/maintenanceRecordDto.js'
import { WrappedBody } from '../../../domain/dto/wrappedBodyDto.js'
import { maintenanceRecordControllers } from '../../controllers/organizationMaintenanceRecordsControllers.js'
import {
  ID_PARAM_SCHEMA,
  CREATE_MAINTENANCE_RECORD_SCHEMA,
  UPDATE_MAINTENANCE_RECORD_SCHEMA,
} from '../../schema/organizationMaintenanceRecordsSchema.js'

const maintenanceRecordsRoutes: FastifyPluginAsync = async (fastify) => {
  const controllers = maintenanceRecordControllers(fastify)

  fastify.get<{ Querystring: { vehicleId?: string } }>(
    '/maintenance-records',
    {},
    controllers.fetchMaintenanceRecords,
  )

  fastify.get<{ Params: { id: string } }>(
    '/maintenance-records/:id',
    { schema: ID_PARAM_SCHEMA },
    controllers.fetchMaintenanceRecord,
  )

  fastify.post<{ Body: WrappedBody<CreateMaintenanceRecordDto> }>(
    '/maintenance-records',
    {
      schema: CREATE_MAINTENANCE_RECORD_SCHEMA,
    },
    controllers.createMaintenanceRecord,
  )

  fastify.put<{ Params: { id: string }; Body: WrappedBody<UpdateMaintenanceRecordDto> }>(
    '/maintenance-records/:id',
    {
      schema: UPDATE_MAINTENANCE_RECORD_SCHEMA,
    },
    controllers.updateMaintenanceRecord,
  )

  fastify.delete<{ Params: { id: string } }>(
    '/maintenance-records/:id',
    {
      schema: ID_PARAM_SCHEMA,
    },
    controllers.deleteMaintenanceRecord,
  )
}

export default maintenanceRecordsRoutes
