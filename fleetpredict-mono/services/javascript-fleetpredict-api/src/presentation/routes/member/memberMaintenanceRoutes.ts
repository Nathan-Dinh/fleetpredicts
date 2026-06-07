import { FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify'
import { maintenanceRecordControllers } from '../../controllers/organizationMaintenanceRecordsControllers.js'

const memberMaintenanceRoutes: FastifyPluginAsync = async (fastify) => {
  const maintenanceRecords = maintenanceRecordControllers(fastify)

  fastify.get<{ Querystring: { vehicleId?: string } }>(
    '/maintenance-records',
    maintenanceRecords.fetchMaintenanceRecords,
  )

  fastify.get(
    '/maintenance-types',
    async (_request: FastifyRequest, reply: FastifyReply) => {
      const { data, error } = await fastify.supabase
        .from('maintenance_types')
        .select('id, name, description')
        .order('name', { ascending: true })

      if (error) throw fastify.appErrors.internal(error.message)

      return reply.send({ success: true, data })
    },
  )
}

export default memberMaintenanceRoutes
