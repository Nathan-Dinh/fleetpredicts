import fastifyRedis from '@fastify/redis'
import { FastifyPluginAsync } from 'fastify'
import fp from 'fastify-plugin'
import { Redis } from 'ioredis'
import { MlCompletionQueue } from '../observable/MlCompletionQueue.js'
import { PredictionEventEmitter } from '../observable/PredictionEventEmitter.js'
import { TripEventBus } from '../observable/TripEventBus.js'
import { VehicleEventBus } from '../observable/VehicleEventBus.js'

const redisPlugin: FastifyPluginAsync = async (fastify) => {
  const redisUrl = process.env.REDIS_URL!

  // Main client for commands (caching, publish, LPUSH)
  await fastify.register(fastifyRedis, { url: redisUrl })

  // Dedicated subscriber client — a subscribed connection cannot run other commands
  const subscriber = new Redis(redisUrl)
  fastify.decorate('redisSub', subscriber)

  // Dedicated blocking-consumer client — BRPOP blocks the connection, so the
  // ML completion worker needs its own client separate from the shared one.
  const mlConsumer = new Redis(redisUrl)

  // Decorate Fastify instance with event buses / queues / in-process emitters
  fastify.decorate('tripEventBus', new TripEventBus(fastify.redis, subscriber))
  fastify.decorate('vehicleEventBus', new VehicleEventBus(fastify.redis, subscriber))
  fastify.decorate('mlCompletionQueue', new MlCompletionQueue(fastify.redis, mlConsumer))
  fastify.decorate('predictionEmitter', new PredictionEventEmitter())

  fastify.addHook('onClose', async () => {
    fastify.mlCompletionQueue.stop()
    await subscriber.quit()
    await mlConsumer.quit()
  })
}

export default fp(redisPlugin, { name: 'redis', dependencies: [] })
