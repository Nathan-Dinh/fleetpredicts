import { FastifyPluginAsync } from 'fastify'
import { WrappedBody } from '../../../domain/dto/wrappedBodyDto.js'
import {
  dvirReportControllers,
  type CreateDvirReportDto,
  type UpdateDvirReportDto,
} from '../../controllers/organizationDvirReportsControllers.js'
import {
  FETCH_DVIR_REPORT_SCHEMA,
  FETCH_DVIR_REPORTS_BY_VEHICLE_SCHEMA,
  CREATE_DVIR_REPORT_SCHEMA,
  UPDATE_DVIR_REPORT_SCHEMA,
} from '../../schema/organizationDvirReportsSchema.js'

const memberDvirReportsRoutes: FastifyPluginAsync = async (fastify) => {
  const controllers = dvirReportControllers(fastify)

  fastify.get<{ Params: { tripId: string } }>(
    '/dvir-reports/trip/:tripId',
    { schema: FETCH_DVIR_REPORT_SCHEMA },
    controllers.fetchDvirReport,
  )

  fastify.get<{ Params: { vehicleId: string } }>(
    '/dvir-reports/vehicle/:vehicleId',
    { schema: FETCH_DVIR_REPORTS_BY_VEHICLE_SCHEMA },
    controllers.fetchDvirReportsByVehicle,
  )

  fastify.post<{ Body: WrappedBody<CreateDvirReportDto> }>(
    '/dvir-reports',
    { schema: CREATE_DVIR_REPORT_SCHEMA },
    controllers.createDvirReport,
  )

  fastify.put<{ Params: { id: string }; Body: WrappedBody<UpdateDvirReportDto> }>(
    '/dvir-reports/:id',
    { schema: UPDATE_DVIR_REPORT_SCHEMA },
    controllers.updateDvirReport,
  )
}

export default memberDvirReportsRoutes
