import { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify'
import fp from 'fastify-plugin'

const authorizePlugin: FastifyPluginAsync = async (fastify) => {
  fastify.decorate(
    'requireAuthority',
    (authority: string | string[]) =>
      async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
        const user = request.user

        if (!user) {
          return reply.status(401).send({
            success: false,
            error: 'Unauthorized',
            message: 'Authentication required',
          })
        }

        const required = Array.isArray(authority) ? authority : [authority]

        const { data: userData, error: userError } = await fastify.supabase
          .from('users')
          .select('role')
          .eq('user_id', user.sub)
          .single()

        if (userError || !userData) {
          return reply.status(403).send({
            success: false,
            error: 'Forbidden',
            message: 'Unable to verify user role',
          })
        }

        const hasAll = required.includes(userData.role)

        if (!hasAll) {
          return reply.status(403).send({
            success: false,
            error: 'Forbidden',
            message: `Access denied. Required permission(s): ${required.join(', ')}`,
          })
        }
      },
  )
}

export default fp(authorizePlugin, {
  name: 'authorize',
  dependencies: ['auth', 'supabase'],
})
