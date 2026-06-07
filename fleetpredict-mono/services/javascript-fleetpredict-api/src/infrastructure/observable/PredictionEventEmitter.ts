/**
 * PredictionEventEmitter - In-process fan-out for prediction updates.
 *
 * Purpose:
 *   The ML completion worker is the SINGLE consumer of the Redis `ml:completion`
 *   queue (once BRPOP pops a message, it's gone). But many SSE clients may be
 *   connected and each needs to know when a prediction completes. This class
 *   is the in-process bus that fans one worker update out to N listeners.
 *
 * NOT to be confused with MlCompletionQueue:
 *   - MlCompletionQueue  = cross-service, Python -> Node, via Redis list (durable)
 *   - PredictionEmitter  = in-process, worker -> SSE handlers, via Node events (zero-loss within one API process)
 *
 * Why the unsubscribe return value:
 *   Each connected SSE client registers one listener. When the browser
 *   disconnects, the SSE controller MUST remove its specific listener (not
 *   all listeners) to avoid leaking memory. Returning a closure that captures
 *   the exact handler reference makes cleanup a one-liner.
 */
import { EventEmitter } from 'node:events'

export type PredictionUpdatedEvent = {
  predictionId: string
  vehicleId: string
  organizationId: string
  status: 'complete' | 'failed'
  probability: number
  prediction: number
  tier: string
  features_encoded: Record<string, number>
}

export class PredictionEventEmitter {
  private readonly emitter = new EventEmitter()

  // All prediction updates flow through one event name. The SSE controller
  // filters by organizationId so one tenant's clients never see another's.
  private static readonly EVENT = 'prediction:updated'

  constructor() {
    // Node warns at 10 listeners by default. We expect roughly one listener
    // per connected SSE client, so raise the ceiling.
    this.emitter.setMaxListeners(100)
  }

  /** Called by mlCompletionWorker after a successful DB update. */
  emit(event: PredictionUpdatedEvent): void {
    this.emitter.emit(PredictionEventEmitter.EVENT, event)
  }

  /**
   * Subscribe a handler and get back a disposer.
   * The returned function removes THIS specific listener - safe to call on
   * browser disconnect without affecting other connected clients.
   */
  on(handler: (event: PredictionUpdatedEvent) => void): () => void {
    this.emitter.on(PredictionEventEmitter.EVENT, handler)
    return () => this.emitter.off(PredictionEventEmitter.EVENT, handler)
  }
}
