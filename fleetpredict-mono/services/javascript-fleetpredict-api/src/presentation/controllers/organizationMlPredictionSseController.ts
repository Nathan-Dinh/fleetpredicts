/**
 * SSE (Server-Sent Events) endpoint for prediction updates.
 *
 * Lifecycle of a single connection:
 *   1. Client hits GET /predictions/stream (EventSource on the frontend).
 *   2. We resolve the user's organization_id and subscribe to
 *      fastify.predictionEmitter, filtering by that org so tenants never see
 *      each other's events.
 *   3. For each matching event, we write a formatted SSE frame
 *      (event: prediction:updated\ndata: {...}\n\n) to the raw socket.
 *   4. We also send a ':ping' comment every 30s so reverse proxies / load
 *      balancers don't consider the connection idle and kill it.
 *   5. When the browser disconnects we tear down both the subscription and
 *      the heartbeat interval.
 *
 * Why reply.hijack():
 *   Fastify normally finalizes the response after the handler returns. SSE
 *   needs to keep the response open indefinitely, so we take manual control
 *   of the raw socket and tell Fastify to stop managing it.
 */
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { getOrganizationId } from '../../application/shared/getOrganizationId.js'
import type { PredictionUpdatedEvent } from '../../infrastructure/observable/PredictionEventEmitter.js'

export function mlPredictionSseController(fastify: FastifyInstance) {
  /** GET /predictions/stream — long-lived SSE connection */
  async function stream(request: FastifyRequest, reply: FastifyReply) {
    const organizationId = await getOrganizationId(fastify.supabase, request.user!.sub)

    // Take manual control of the response before writing SSE headers.
    reply.hijack()

    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      // Disables nginx proxy buffering so events flush in real time.
      'X-Accel-Buffering': 'no',
    })

    // Send an initial frame so the client knows the stream is live. Some
    // clients don't consider the connection "open" until they receive bytes.
    reply.raw.write('event: ready\ndata: {}\n\n')

    // Wire up the in-process listener. The disposer captures this exact handler
    // so cleanup is precise — other SSE clients' listeners are untouched.
    const unsubscribe = fastify.predictionEmitter.on((event: PredictionUpdatedEvent) => {
      // Tenant isolation: never send one org's events to another org's client.
      if (event.organizationId !== organizationId) return

      reply.raw.write(`event: prediction:updated\ndata: ${JSON.stringify(event)}\n\n`)
    })

    // Proxies/LBs kill idle TCP connections; SSE comments (lines starting with
    // ':') keep the pipe warm without confusing the browser's EventSource.
    const heartbeat = setInterval(() => {
      reply.raw.write(': ping\n\n')
    }, 30_000)

    // Browser disconnected (tab closed, network drop, etc). Clean everything up.
    request.raw.on('close', () => {
      clearInterval(heartbeat)
      unsubscribe()
      reply.raw.end()
    })
  }

  return { stream }
}
