import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import {
  organizationUserService,
  type UpdateOrganizationUserDto,
} from '../../application/services/organizationUserServices.js'
import type { WrappedBody } from '../../domain/dto/wrappedBodyDto.js'

export type { UpdateOrganizationUserDto }

export function authControllers(fastify: FastifyInstance) {
  const orgUserService = organizationUserService(fastify.supabase)

  async function fetchMe(request: FastifyRequest, reply: FastifyReply) {
    const { data, error } = await orgUserService.fetchMe(request.user!.sub)
    if (error || !data) throw fastify.appErrors.notFound('User not found')
    return reply.send({ success: true, data })
  }

  async function updateMe(
    request: FastifyRequest<{ Body: WrappedBody<UpdateOrganizationUserDto> }>,
    reply: FastifyReply,
  ) {
    const { data, error } = await orgUserService.updateMe(request.user!.sub, request.body.request)
    if (error) throw fastify.appErrors.internal(error.message)
    return reply.send({ success: true, data })
  }

  return {
    fetchMe,
    updateMe,
  }
}
