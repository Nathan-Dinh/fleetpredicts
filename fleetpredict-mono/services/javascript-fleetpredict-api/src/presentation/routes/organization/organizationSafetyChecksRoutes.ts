import { FastifyPluginAsync } from 'fastify'
import type { CreateSafetyCheckDto } from '../../../domain/dto/safetyCheckDto.js'
import { WrappedBody } from '../../../domain/dto/wrappedBodyDto.js'
import { safetyCheckControllers } from '../../controllers/organizationSafetyChecksControllers.js'
import {
  VEHICLE_ID_PARAM_SCHEMA,
  CREATE_SAFETY_CHECK_SCHEMA,
  SAFETY_CHECK_ID_PARAM_SCHEMA,
} from '../../schema/organizationSafetyChecksSchema.js'

const safetyChecksRoutes: FastifyPluginAsync = async (fastify) => {
  const controllers = safetyCheckControllers(fastify)

  fastify.get<{ Params: { vehicleId: string } }>(
    '/vehicles/:vehicleId/safety-checks',
    { schema: VEHICLE_ID_PARAM_SCHEMA },
    controllers.fetchSafetyChecks,
  )

  fastify.post<{ Params: { vehicleId: string }; Body: WrappedBody<CreateSafetyCheckDto> }>(
    '/vehicles/:vehicleId/safety-checks',
    { schema: CREATE_SAFETY_CHECK_SCHEMA },
    controllers.createSafetyCheck,
  )

  fastify.delete<{ Params: { id: string } }>(
    '/safety-checks/:id',
    { schema: SAFETY_CHECK_ID_PARAM_SCHEMA },
    controllers.deleteSafetyCheck,
  )
}

export default safetyChecksRoutes
