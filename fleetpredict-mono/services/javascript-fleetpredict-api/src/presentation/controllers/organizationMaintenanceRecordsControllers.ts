import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import {
  organizationMaintenanceRecordsService,
  type CreateMaintenanceRecordDto,
  type UpdateMaintenanceRecordDto,
} from '../../application/services/organizationMaintenanceRecordsService.js'
import type { WrappedBody } from '../../domain/dto/wrappedBodyDto.js'

export function maintenanceRecordControllers(fastify: FastifyInstance) {
  const service = organizationMaintenanceRecordsService(fastify.supabase)

  async function fetchMaintenanceRecords(
    request: FastifyRequest<{ Querystring: { vehicleId?: string } }>,
    reply: FastifyReply,
  ) {
    const { data, error } = await service.fetchMaintenanceRecords(request.user!.sub, request.query.vehicleId)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.send({ success: true, data })
  }

  async function fetchMaintenanceRecord(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    const { data, error } = await service.fetchMaintenanceRecord(request.params.id, request.user!.sub)

    if (error) throw fastify.appErrors.notFound('Maintenance record not found')

    return reply.send({ success: true, data })
  }

  async function createMaintenanceRecord(
    request: FastifyRequest<{ Body: WrappedBody<CreateMaintenanceRecordDto> }>,
    reply: FastifyReply,
  ) {
    const { data, error } = await service.createMaintenanceRecord(request.user!.sub, request.body.request)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.status(201).send({ success: true, data })
  }

  async function updateMaintenanceRecord(
    request: FastifyRequest<{ Params: { id: string }; Body: WrappedBody<UpdateMaintenanceRecordDto> }>,
    reply: FastifyReply,
  ) {
    const { data, error } = await service.updateMaintenanceRecord(request.params.id, request.user!.sub, request.body.request)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.send({ success: true, data })
  }

  async function deleteMaintenanceRecord(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    const { error } = await service.deleteMaintenanceRecord(request.params.id, request.user!.sub)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.status(204).send()
  }

  return {
    fetchMaintenanceRecords,
    fetchMaintenanceRecord,
    createMaintenanceRecord,
    updateMaintenanceRecord,
    deleteMaintenanceRecord,
  }
}
