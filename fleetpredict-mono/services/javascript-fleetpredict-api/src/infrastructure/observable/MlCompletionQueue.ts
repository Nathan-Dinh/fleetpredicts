/**
 * MlCompletionQueue - Durable Redis list queue for ML completion messages.
 *
 * Flow:
 *   1. Python ML service LPUSHes a completion message after scoring a vehicle.
 *   2. The API's background worker BRPOPs the list and updates the pending
 *      ml_predictions row to status='complete'.
 *
 * Why a list (not pub/sub):
 *   Pub/sub is lossy - if the API is down when ML publishes, the message
 *   vanishes and the row stays 'pending' forever. A list persists messages
 *   until a consumer pops them, so ML completions survive API restarts.
 *
 * Why two Redis clients:
 *   BRPOP is a blocking command; the client waiting on it can't serve other
 *   requests. We use a dedicated consumer client so request-path code (caching,
 *   publishing) keeps using the shared producer client.
 */
import type { Redis } from 'ioredis'

export type MlCompletionMessage = {
  predictionId: string
  vehicleId: string
  probability: number
  prediction: number
  tier: string
  features_encoded: Record<string, number>
}

export class MlCompletionQueue {
  // Redis key for the list. ML service LPUSHes here; API worker BRPOPs from here.
  private static readonly key = 'ml:completion'

  // Flag read by the consume loop so the app can shut down cleanly.
  private stopped = false

  constructor(
    private readonly producer: Redis, // shared client, used by push() and anywhere that needs LPUSH
    private readonly consumer: Redis, // dedicated blocking client, ONLY for BRPOP
  ) {}

  /** Producer side - push a completion message onto the queue. */
  async push(msg: MlCompletionMessage): Promise<void> {
    await this.producer.lpush(MlCompletionQueue.key, JSON.stringify(msg))
  }

  /**
   * Consumer side - blocking loop that pulls messages off the queue one at a
   * time and invokes the handler. Runs forever until stop() is called.
   *
   * Error handling:
   *   - BRPOP failures (e.g. Redis disconnect): log and retry after 1s.
   *   - Handler errors: log and move on to the next message. We don't want
   *     one poisoned payload to kill the worker and leave the queue unread.
   */
  async consume(handler: (msg: MlCompletionMessage) => Promise<void>): Promise<void> {
    while (!this.stopped) {
      let res: [string, string] | null
      try {
        // Second arg is timeout in seconds; 0 = block forever.
        res = await this.consumer.brpop(MlCompletionQueue.key, 0)
      } catch (err) {
        // If stop() was called mid-BRPOP, ioredis throws - that's expected on shutdown.
        if (this.stopped) return
        console.error('[MlCompletionQueue] BRPOP failed:', err)
        await new Promise((r) => setTimeout(r, 1000))
        continue
      }

      // Timed out (shouldn't happen with timeout=0) or shutting down.
      if (!res || this.stopped) continue

      // brpop returns [key, value]; we only care about value.
      const [, raw] = res
      try {
        await handler(JSON.parse(raw) as MlCompletionMessage)
      } catch (err) {
        console.error('[MlCompletionQueue] handler failed:', err)
      }
    }
  }

  /** Signal the consume loop to exit on the next iteration. Called from onClose. */
  stop(): void {
    this.stopped = true
  }
}
