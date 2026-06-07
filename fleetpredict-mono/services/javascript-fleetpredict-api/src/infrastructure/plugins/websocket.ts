import fastifyWebsocket from '@fastify/websocket'
import { FastifyPluginAsync } from 'fastify'
import fp from 'fastify-plugin'

const websocketPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(fastifyWebsocket, {
    options: { maxPayload: 1_048_576 }, // 1 MiB
  })
}

export default fp(websocketPlugin, { name: 'websocket' })
