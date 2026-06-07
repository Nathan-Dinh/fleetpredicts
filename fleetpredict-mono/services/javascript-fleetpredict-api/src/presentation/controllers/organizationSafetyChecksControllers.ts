import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import {
  organizationSafetyChecksService,
  type CreateSafetyCheckDto,
} from '../../application/services/organizationSafetyChecksService.js'
import type { WrappedBody } from '../../domain/dto/wrappedBodyDto.js'

export function safetyCheckControllers(fastify: FastifyInstance) {
  const service = organizationSafetyChecksService(fastify.supabase)

  async function fetchSafetyChecks(
    request: FastifyRequest<{ Params: { vehicleId: string } }>,
    reply: FastifyReply,
  ) {
    const { data, error } = await service.fetchSafetyChecks(request.params.vehicleId, request.user!.sub)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.send({ success: true, data })
  }

  async function createSafetyCheck(
    request: FastifyRequest<{ Params: { vehicleId: string }; Body: WrappedBody<CreateSafetyCheckDto> }>,
    reply: FastifyReply,
  ) {
    const { data, error } = await service.createSafetyCheck(
      request.user!.sub,
      request.params.vehicleId,
      request.body.request,
    )

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.status(201).send({ success: true, data })
  }

  async function deleteSafetyCheck(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    const { error } = await service.deleteSafetyCheck(request.params.id, request.user!.sub)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.status(204).send()
  }

  return { fetchSafetyChecks, createSafetyCheck, deleteSafetyCheck }
}
