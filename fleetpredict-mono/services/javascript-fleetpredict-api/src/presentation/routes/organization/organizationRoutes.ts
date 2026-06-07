import { FastifyPluginAsync } from 'fastify'
import { organizationService } from '../../../application/services/organizationServices.js'
import { UPDATE_SETTINGS_SCHEMA } from '../../schema/organizationSchema.js'

interface WrappedBody<T> {
  request: T
  meta: { userInformation: Record<string, unknown> }
}

interface UpdateSettingsDto {
  fuel_price_per_gallon?: number | null
}

const organizationRoutes: FastifyPluginAsync = async (fastify) => {
  const service = organizationService(fastify.supabase)

  fastify.get('/current', async (request, reply) => {
    const { data, error } = await service.fetchCurrentOrganization(request.user!.sub)

    if (error || !data) throw fastify.appErrors.notFound('Organization not found')

    return reply.send({ success: true, data })
  })

  fastify.patch<{ Body: WrappedBody<UpdateSettingsDto> }>(
    '/settings',
    { schema: UPDATE_SETTINGS_SCHEMA },
    async (request, reply) => {
      const { data, error } = await service.updateSettings(request.user!.sub, request.body.request)

      if (error) throw fastify.appErrors.internal(error.message)

      return reply.send({ success: true, data })
    },
  )
}

export default organizationRoutes
