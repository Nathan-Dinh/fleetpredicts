import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { routeOptimizationService } from '../../application/services/organizationRouteOptimizationService.js'
import type { RouteOptimizeRequestDto } from '../../domain/dto/routeOptimizationDto.js'

interface WrappedBody {
  request: RouteOptimizeRequestDto
  meta: { userInformation: Record<string, unknown> }
}

export function routeOptimizationController(fastify: FastifyInstance) {
  const mapboxToken = process.env.MAPBOX_ACCESS_TOKEN
  const weatherApiKey = process.env.OPENWEATHERMAP_API_KEY

  if (!mapboxToken) {
    throw new Error('MAPBOX_ACCESS_TOKEN environment variable is required for route optimization')
  }

  const service = routeOptimizationService(fastify.supabase, mapboxToken, weatherApiKey ?? '')

  async function optimizeRoute(request: FastifyRequest<{ Body: WrappedBody }>, reply: FastifyReply) {
    try {
      const result = await service.optimizeRoute(request.user!.sub, request.body.request)
      return reply.send({ success: true, data: result })
    } catch (err) {
      throw fastify.appErrors.internal((err as Error).message)
    }
  }

  return { optimizeRoute }
}
