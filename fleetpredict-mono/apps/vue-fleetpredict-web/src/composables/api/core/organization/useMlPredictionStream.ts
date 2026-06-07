/**
 * useMlPredictionStream - Hand-rolled SSE client for live prediction updates.
 *
 * Why not EventSource? The native API can't send custom headers, but our SSE
 * endpoint sits behind the Auth0 Bearer preHandler. So we open the stream with
 * fetch + ReadableStream, parse SSE frames manually, and hand the `data` blob
 * of every `prediction:updated` event to the caller.
 *
 * The caller is responsible for filtering events by vehicleId — this composable
 * is a dumb pipe, not aware of routing.
 */
import { useAuthStore } from '@/stores/auth'
import type { MlFeaturesEncoded } from './useMlPrediction'

export interface MlPredictionUpdate {
  predictionId: string
  vehicleId: string
  probability: number
  prediction: number
  tier: string
  features_encoded: MlFeaturesEncoded
}

export interface UseMlPredictionStreamOptions {
  onUpdate: (event: MlPredictionUpdate) => void
}

const STREAM_URL = '/core/api/organization/predictions/stream'
const RECONNECT_DELAY_MS = 2000

export function useMlPredictionStream({ onUpdate }: UseMlPredictionStreamOptions) {
  let controller: AbortController | null = null
  let stopped = false

  // Parse a single SSE frame ("event: X\ndata: Y\n\n") into {event, data}.
  // SSE frames are \n\n-delimited; lines inside a frame are \n-delimited.
  function parseFrame(frame: string): { event: string; data: string } | null {
    let event = 'message'
    const dataLines: string[] = []

    for (const line of frame.split('\n')) {
      if (line.startsWith('event:')) event = line.slice(6).trim()
      else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim())
      // `:` lines are comment heartbeats — ignore.
    }

    if (dataLines.length === 0) return null
    return { event, data: dataLines.join('\n') }
  }

  async function connect(): Promise<void> {
    const token = useAuthStore().accessToken
    if (!token) {
      console.warn('[useMlPredictionStream] no auth token — skipping connect')
      return
    }

    controller = new AbortController()

    const response = await fetch(STREAM_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'text/event-stream',
      },
      credentials: 'include',
      signal: controller.signal,
    })

    if (!response.ok || !response.body) {
      throw new Error(`SSE connect failed: ${response.status} ${response.statusText}`)
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let buffer = ''

    while (true) {
      const { value, done } = await reader.read()
      if (done) return

      buffer += decoder.decode(value, { stream: true })

      // Drain every complete frame in the buffer; leave any partial tail for
      // the next chunk.
      let sep = buffer.indexOf('\n\n')
      while (sep !== -1) {
        const frame = buffer.slice(0, sep)
        buffer = buffer.slice(sep + 2)

        const parsed = parseFrame(frame)
        if (parsed && parsed.event === 'prediction:updated') {
          try {
            onUpdate(JSON.parse(parsed.data) as MlPredictionUpdate)
          } catch (err) {
            console.error('[useMlPredictionStream] bad event payload:', err)
          }
        }
        // `ready` and other control events are ignored.

        sep = buffer.indexOf('\n\n')
      }
    }
  }

  async function start(): Promise<void> {
    stopped = false

    // Loop: reconnect with a short backoff unless stop() was called. Covers
    // transient network blips + API restarts.
    while (!stopped) {
      try {
        await connect()
        // Stream ended cleanly — server closed. If we weren't asked to stop,
        // that's unexpected; fall through to the reconnect delay.
      } catch (err) {
        if (stopped) return
        if (err instanceof DOMException && err.name === 'AbortError') return
        console.error('[useMlPredictionStream] connection error:', err)
      }

      if (stopped) return
      await new Promise((resolve) => setTimeout(resolve, RECONNECT_DELAY_MS))
    }
  }

  function stop(): void {
    stopped = true
    controller?.abort()
  }

  return { start, stop }
}
