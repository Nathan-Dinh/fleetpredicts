import { FastifyInstance } from 'fastify'
import type {
  CreateVehicleDto,
  UpdateVehicleDto,
  UpdateVehicleStatusDto,
  VehicleFilterDto,
} from '../../domain/dto/vehicleDto.js'
import { mlFeatureRepository } from '../../domain/repositories/mlFeatureRepository.js'
import { mlPredictionRepository } from '../../domain/repositories/mlPredictionRepository.js'
import { vehicleRepository } from '../../domain/repositories/vehicleRepository.js'
import { getOrganizationId } from '../shared/getOrganizationId.js'
import { getUser } from '../shared/getUser.js'

export type { CreateVehicleDto, UpdateVehicleDto, UpdateVehicleStatusDto, VehicleFilterDto }

export function vehiclesService(fastify: FastifyInstance) {
  const supabase = fastify.supabase
  const repo = vehicleRepository(supabase)
  const mlPredictionRepo = mlPredictionRepository(supabase)
  const featureRepo = mlFeatureRepository(supabase)

  async function fetchVehicles(userId: string, filters?: VehicleFilterDto) {
    const organizationId = await getOrganizationId(supabase, userId)
    const { data, count, error } = await repo.findByOrganization(organizationId, filters)
    return { data, total: count ?? data?.length ?? 0, error }
  }

  // Kick off an async ML prediction for a vehicle. Inserts a pending row
  // synchronously (so the caller + frontend have an id to track), then
  // fire-and-forgets feature collection + Redis publish. Used by both
  // createVehicle and updateVehicle — any write that can change ML features
  // should re-score the vehicle.
  function kickOffPrediction(vehicleId: string, organizationId: string) {
    void (async () => {
      let predictionId: string | null = null
      try {
        const pending = await mlPredictionRepo.insertPending({ vehicleId, organizationId })

        if (pending.error || !pending.data) {
          fastify.log.error({ err: pending.error, vehicleId }, 'failed to insert pending ml_prediction')
          return
        }

        predictionId = pending.data.id as string

        const features = await featureRepo.collectFeatures(vehicleId)
        await fastify.vehicleEventBus.publish({
          predictionId,
          vehicleId,
          organizationId,
          features,
        })
      } catch (err) {
        const message = err instanceof Error ? err.message : 'unknown error'
        fastify.log.error({ err, vehicleId, predictionId }, 'kickOffPrediction failed')
        if (predictionId) {
          // Swallow any secondary failure so we don't re-throw out of the
          // fire-and-forget wrapper and drop the root cause.
          await mlPredictionRepo
            .updateFailed({ predictionId, errorMessage: message })
            .catch((updateErr) =>
              fastify.log.error({ err: updateErr, predictionId }, 'failed to mark prediction failed'),
            )
        }
      }
    })()
  }

  async function createVehicle(userId: string, dto: CreateVehicleDto) {
    const user = await getUser(supabase, userId)

    const result = await repo.create({
      ...dto,
      user_id: user.id,
      organization_id: user.organization_id,
      status: dto.status || 'available',
      current_mileage: dto.current_mileage || 0,
    })

    if (result.error || !result.data) return result

    kickOffPrediction(result.data.id as string, user.organization_id as string)

    return result
  }

  async function updateVehicle(vehicleId: string, userId: string, dto: UpdateVehicleDto) {
    const organizationId = await getOrganizationId(supabase, userId)
    const result = await repo.update(vehicleId, organizationId, { ...dto })

    if (!result.error && result.data) kickOffPrediction(vehicleId, organizationId)

    return result
  }

  // Manual re-run of the prediction pipeline for an existing vehicle. Used by
  // the POST /vehicles/:vehicleId/prediction endpoint — lets the user retry a
  // failed prediction or get a fresh score without mutating the vehicle.
  async function recalculatePrediction(vehicleId: string, userId: string) {
    const organizationId = await getOrganizationId(supabase, userId)

    // Verify the vehicle exists and belongs to the user's org before kicking
    // off work. Without this, a rogue UUID would silently insert an orphan
    // pending row that never gets scored.
    const { data: vehicle, error } = await repo.findById(vehicleId, organizationId)
    if (error || !vehicle) return { error: error ?? new Error('Vehicle not found') }

    kickOffPrediction(vehicleId, organizationId)
    return { error: null }
  }

  async function updateVehicleStatus(vehicleId: string, userId: string, dto: UpdateVehicleStatusDto) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.updateStatus(vehicleId, organizationId, dto.status)
  }

  async function deleteVehicle(vehicleId: string, userId: string) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.remove(vehicleId, organizationId)
  }

  async function fetchVehicle(vehicleId: string, userId: string) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.findById(vehicleId, organizationId)
  }

  async function checkVinUnique(userId: string, vin: string, excludeVehicleId?: string) {
    const organizationId = await getOrganizationId(supabase, userId)
    const { data, error } = await repo.findByVin(organizationId, vin, excludeVehicleId)

    if (error) return { unique: false, error }

    return { unique: !data || data.length === 0, error: null }
  }

  return {
    fetchVehicles,
    fetchVehicle,
    createVehicle,
    updateVehicle,
    updateVehicleStatus,
    deleteVehicle,
    checkVinUnique,
    recalculatePrediction,
  }
}
