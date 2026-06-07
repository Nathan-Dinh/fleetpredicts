import type { Redis } from 'ioredis'

export class TripEventBus {
  private static readonly channel = 'trip:created'

  constructor(
    private readonly publisher: Redis,
    private readonly subscriber: Redis,
  ) {}

  async publish(data: unknown): Promise<void> {
    await this.publisher.publish(TripEventBus.channel, JSON.stringify(data))
  }

  on(handler: (data: unknown) => void): void {
    this.subscriber.subscribe(TripEventBus.channel)
    this.subscriber.on('message', (ch, message) => {
      if (ch === TripEventBus.channel) handler(JSON.parse(message))
    })
  }
}
