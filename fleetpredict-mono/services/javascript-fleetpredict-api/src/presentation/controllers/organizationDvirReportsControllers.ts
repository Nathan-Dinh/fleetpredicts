import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import {
  organizationDvirReportsService,
  type CreateDvirReportDto,
  type UpdateDvirReportDto,
} from '../../application/services/organizationDvirReportsService.js'
import type { WrappedBody } from '../../domain/dto/wrappedBodyDto.js'

export type { CreateDvirReportDto, UpdateDvirReportDto }

export function dvirReportControllers(fastify: FastifyInstance) {
  const service = organizationDvirReportsService(fastify.supabase)

  async function fetchDvirReport(
    request: FastifyRequest<{ Params: { tripId: string } }>,
    reply: FastifyReply,
  ) {
    const { data, error } = await service.fetchDvirReport(request.user!.sub, request.params.tripId)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.send({ success: true, data })
  }

  async function createDvirReport(
    request: FastifyRequest<{ Body: WrappedBody<CreateDvirReportDto> }>,
    reply: FastifyReply,
  ) {
    const { data, error } = await service.createDvirReport(request.user!.sub, request.body.request)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.status(201).send({ success: true, data })
  }

  async function updateDvirReport(
    request: FastifyRequest<{ Params: { id: string }; Body: WrappedBody<UpdateDvirReportDto> }>,
    reply: FastifyReply,
  ) {
    const { data, error } = await service.updateDvirReport(request.params.id, request.user!.sub, request.body.request)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.send({ success: true, data })
  }

  async function fetchDvirReportsByVehicle(
    request: FastifyRequest<{ Params: { vehicleId: string } }>,
    reply: FastifyReply,
  ) {
    const { data, error } = await service.fetchDvirReportsByVehicle(
      request.user!.sub,
      request.params.vehicleId,
    )

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.send({ success: true, data })
  }

  return {
    fetchDvirReport,
    fetchDvirReportsByVehicle,
    createDvirReport,
    updateDvirReport,
  }
}
