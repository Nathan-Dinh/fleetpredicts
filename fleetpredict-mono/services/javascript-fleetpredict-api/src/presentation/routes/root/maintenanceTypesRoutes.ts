import { FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify'

const maintenanceTypesRoutes: FastifyPluginAsync = async (fastify) => {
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

export default maintenanceTypesRoutes
