import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import {
  tripsService,
  type CreateTripDto,
  type UpdateTripDto,
  type MemberTripFilterDto,
} from '../../application/services/organizationTripsService.js'
import type { WrappedBody } from '../../domain/dto/wrappedBodyDto.js'

export type { CreateTripDto, UpdateTripDto, MemberTripFilterDto }

type FetchTripsQuery = {
  dateFrom?: string
  dateTo?: string
  vehicleId?: string
  driverId?: string
  search?: string
  sortBy?: string
  sortOrder?: string
  page?: string
  itemsPerPage?: string
}

export function tripControllers(fastify: FastifyInstance) {
  const service = tripsService(fastify.supabase)

  async function fetchTrips(request: FastifyRequest<{ Querystring: FetchTripsQuery }>, reply: FastifyReply) {
    const q = request.query
    const filters = {
      dateFrom: q.dateFrom,
      dateTo: q.dateTo,
      vehicleId: q.vehicleId,
      driverId: q.driverId,
      search: q.search,
      sortBy: q.sortBy,
      sortOrder: q.sortOrder as 'asc' | 'desc' | undefined,
      page: q.page ? parseInt(q.page, 10) : undefined,
      itemsPerPage: q.itemsPerPage ? parseInt(q.itemsPerPage, 10) : undefined,
    }

    const { data, total, error } = await service.fetchTrips(request.user!.sub, filters)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.send({ success: true, data, total })
  }

  async function createTrip(request: FastifyRequest<{ Body: WrappedBody<CreateTripDto> }>, reply: FastifyReply) {
    const { data, error } = await service.createTrip(request.user!.sub, request.body.request)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.status(201).send({ success: true, data })
  }

  async function updateTrip(
    request: FastifyRequest<{ Params: { id: string }; Body: WrappedBody<UpdateTripDto> }>,
    reply: FastifyReply,
  ) {
    const { data, error } = await service.updateTrip(request.params.id, request.user!.sub, request.body.request)

    if (error) throw fastify.appErrors.notFound('Trip not found')

    return reply.send({ success: true, data })
  }

  async function fetchTrip(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { data, error } = await service.fetchTrip(request.params.id, request.user!.sub)

    if (error || !data) throw fastify.appErrors.notFound('Trip not found')

    return reply.send({ success: true, data })
  }

  async function deleteTrip(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { error } = await service.deleteTrip(request.params.id, request.user!.sub)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.status(204).send()
  }

  async function fetchMemberTrips(
    request: FastifyRequest<{ Querystring: Omit<FetchTripsQuery, 'driverId' | 'vehicleId'> }>,
    reply: FastifyReply,
  ) {
    const q = request.query
    const filters: MemberTripFilterDto = {
      dateFrom: q.dateFrom,
      dateTo: q.dateTo,
      search: q.search,
      sortBy: q.sortBy,
      sortOrder: q.sortOrder as 'asc' | 'desc' | undefined,
      page: q.page ? parseInt(q.page, 10) : undefined,
      itemsPerPage: q.itemsPerPage ? parseInt(q.itemsPerPage, 10) : undefined,
    }

    const { data, total, error } = await service.fetchMemberTrips(request.user!.sub, filters)

    if (error) throw fastify.appErrors.internal(error.message)

    return reply.send({ success: true, data, total })
  }

  return {
    fetchTrips,
    fetchTrip,
    fetchMemberTrips,
    createTrip,
    updateTrip,
    deleteTrip,
  }
}
