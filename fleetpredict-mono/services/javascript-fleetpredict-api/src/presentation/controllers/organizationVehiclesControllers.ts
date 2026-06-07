import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import {
  vehiclesService,
  type CreateVehicleDto,
  type UpdateVehicleDto,
  type UpdateVehicleStatusDto,
  type VehicleFilterDto,
} from '../../application/services/organizationVehiclesServices.js'
import type { WrappedBody } from '../../domain/dto/wrappedBodyDto.js'

export type { CreateVehicleDto, UpdateVehicleDto, UpdateVehicleStatusDto }

type FetchVehiclesQuery = {
  status?: string
  make?: string
  search?: string
  sortBy?: string
  sortOrder?: string
  page?: string
  itemsPerPage?: string
}

export function vehicleControllers(fastify: FastifyInstance) {
  const service = vehiclesService(fastify)

  async function fetchVehicles(
    request: FastifyRequest<{ Querystring: FetchVehiclesQuery }>,
    reply: FastifyReply,
  ) {
    const { status, make, search, sortBy, sortOrder, page, itemsPerPage } = request.query
    const filters: VehicleFilterDto = {
      status: status as VehicleFilterDto['status'],
      make,
      search,
      sortBy,
      sortOrder: sortOrder as VehicleFilterDto['sortOrder'],
      page: page != null ? parseInt(page, 10) : undefined,
      itemsPerPage: itemsPerPage != null ? parseInt(itemsPerPage, 10) : undefined,
    }

    const { data, total, error } = await service.fetchVehicles(request.user!.sub, filters)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.send({ success: true, data, total })
  }

  async function fetchVehicle(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { data, error } = await service.fetchVehicle(request.params.id, request.user!.sub)

    if (error || !data) throw fastify.appErrors.notFound('Vehicle not found')

    return reply.send({ success: true, data })
  }

  async function createVehicle(request: FastifyRequest<{ Body: WrappedBody<CreateVehicleDto> }>, reply: FastifyReply) {
    const { data, error } = await service.createVehicle(request.user!.sub, request.body.request)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.status(201).send({ success: true, data })
  }

  async function updateVehicle(
    request: FastifyRequest<{ Params: { id: string }; Body: WrappedBody<UpdateVehicleDto> }>,
    reply: FastifyReply,
  ) {
    const { data, error } = await service.updateVehicle(request.params.id, request.user!.sub, request.body.request)

    if (error) throw fastify.appErrors.notFound('Vehicle not found')

    return reply.send({ success: true, data })
  }

  async function updateVehicleStatus(
    request: FastifyRequest<{ Params: { id: string }; Body: WrappedBody<UpdateVehicleStatusDto> }>,
    reply: FastifyReply,
  ) {
    const { error } = await service.updateVehicleStatus(request.params.id, request.user!.sub, request.body.request)

    if (error) throw fastify.appErrors.notFound('Vehicle not found')

    return reply.send({ success: true })
  }

  async function deleteVehicle(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { error } = await service.deleteVehicle(request.params.id, request.user!.sub)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.status(204).send()
  }

  async function checkVinUnique(
    request: FastifyRequest<{ Querystring: { vin: string; excludeVehicleId?: string } }>,
    reply: FastifyReply,
  ) {
    const { vin, excludeVehicleId } = request.query
    const { unique, error } = await service.checkVinUnique(request.user!.sub, vin, excludeVehicleId)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.send({ success: true, unique })
  }

  return {
    fetchVehicles,
    fetchVehicle,
    createVehicle,
    updateVehicle,
    updateVehicleStatus,
    deleteVehicle,
    checkVinUnique,
  }
}
