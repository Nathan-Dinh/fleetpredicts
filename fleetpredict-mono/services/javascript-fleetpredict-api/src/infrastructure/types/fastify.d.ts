import 'fastify'
import { SupabaseClient } from '@supabase/supabase-js'
import type { Redis } from 'ioredis'
import type { MlCompletionQueue } from '../observable/MlCompletionQueue.ts'
import type { PredictionEventEmitter } from '../observable/PredictionEventEmitter.ts'
import type { TripEventBus } from '../observable/TripEventBus.ts'
import type { VehicleEventBus } from '../observable/VehicleEventBus.ts'
import type { AppError } from './errorTypes.ts'
import type { JwtPayload } from './models.ts'

declare module 'fastify' {
  interface FastifyRequest {
    user?: JwtPayload
  }

  interface FastifyInstance {
    supabase: SupabaseClient
  }

  interface FastifyInstance {
    redisSub: Redis
    tripEventBus: TripEventBus
    vehicleEventBus: VehicleEventBus
    mlCompletionQueue: MlCompletionQueue
    predictionEmitter: PredictionEventEmitter
  }

  interface FastifyInstance {
    uow: UnitOfWork
  }

  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>
    optionalAuthenticate: (request: FastifyRequest) => Promise<void>
    requireAuthority: (authority: string | string[]) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>
  }

  interface FastifyInstance {
    appErrors: {
      badRequest: (message: string, details?: unknown) => AppError
      unauthorized: (message?: string) => AppError
      forbidden: (message?: string) => AppError
      notFound: (message?: string) => AppError
      conflict: (message: string) => AppError
      internal: (message?: string) => AppError
    }
  }
}
