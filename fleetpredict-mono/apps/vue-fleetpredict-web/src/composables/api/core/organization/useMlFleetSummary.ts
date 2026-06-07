import { storeToRefs } from 'pinia'
import { useVehicles } from './useVehicles'
import { useMlPrediction } from './useMlPrediction'
import { useVehiclesStore } from '@/stores/vehicles'

export interface VehiclePredictionSummary {
  vehicleId: string
  vehicleName: string
  make: string
  model: string
  year: number
  probability: number
  tier: string
}

export function useMlFleetSummary() {
  const { fetchVehicles } = useVehicles()
  const { vehicles } = storeToRefs(useVehiclesStore())
  const { fetchPrediction } = useMlPrediction()

  async function fetchFleetPredictions(): Promise<VehiclePredictionSummary[]> {
    await fetchVehicles()

    const results = await Promise.allSettled(
      vehicles.value.map(async (vehicle) => {
        const { data, error } = await fetchPrediction(vehicle.id)
        // Skip non-complete rows (pending/failed) — their probability/tier are
        // null and would crash the downstream chart code. Full support for
        // those states on the fleet-summary UI is a separate task.
        if (error || !data || data.status !== 'complete' || data.probability === null || data.tier === null) {
          return null
        }
        return {
          vehicleId: vehicle.id,
          vehicleName: vehicle.name,
          make: vehicle.make,
          model: vehicle.model,
          year: vehicle.year,
          probability: data.probability,
          tier: data.tier,
        } as VehiclePredictionSummary
      }),
    )

    return results
      .filter(
        (r): r is PromiseFulfilledResult<VehiclePredictionSummary | null> =>
          r.status === 'fulfilled',
      )
      .map((r) => r.value)
      .filter((r): r is VehiclePredictionSummary => r !== null)
  }

  return { fetchFleetPredictions }
}
