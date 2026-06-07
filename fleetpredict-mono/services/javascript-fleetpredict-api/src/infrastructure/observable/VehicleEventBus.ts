import type { Redis } from 'ioredis'

export class VehicleEventBus {
  private static readonly channel = 'vehicle:created'

  constructor(
    private readonly publisher: Redis,
    private readonly subscriber: Redis,
  ) {}

  async publish(data: unknown): Promise<void> {
    await this.publisher.publish(VehicleEventBus.channel, JSON.stringify(data))
  }

  on(handler: (data: unknown) => void): void {
    this.subscriber.subscribe(VehicleEventBus.channel)
    this.subscriber.on('message', (ch, message) => {
      if (ch === VehicleEventBus.channel) handler(JSON.parse(message))
    })
  }
}
