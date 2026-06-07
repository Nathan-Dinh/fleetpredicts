import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import {
  membersService,
  type InviteMemberDto,
} from '../../application/services/organizationMembersService.js'
import type { WrappedBody } from '../../domain/dto/wrappedBodyDto.js'

export type { InviteMemberDto }

export function memberControllers(fastify: FastifyInstance) {
  const service = membersService(fastify.supabase)

  async function fetchMembers(request: FastifyRequest, reply: FastifyReply) {
    const { data, error } = await service.fetchMembers(request.user!.sub)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.send({ success: true, data })
  }

  async function inviteMember(request: FastifyRequest<{ Body: WrappedBody<InviteMemberDto> }>, reply: FastifyReply) {
    const { email, role } = request.body.request
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw fastify.appErrors.badRequest('A valid email address is required')
    }
    if (!role || !['admin', 'member'].includes(role)) {
      throw fastify.appErrors.badRequest('Role must be "admin" or "member"')
    }

    const { data, error } = await service.inviteMember(request.user!.sub, request.body.request)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.status(201).send({ success: true, data })
  }

  async function deleteMember(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { error } = await service.deleteMember(request.params.id, request.user!.sub)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.status(204).send()
  }

  return {
    fetchMembers,
    inviteMember,
    deleteMember,
  }
}
