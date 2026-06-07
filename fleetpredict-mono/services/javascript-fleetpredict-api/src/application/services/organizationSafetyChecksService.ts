import { SupabaseClient } from '@supabase/supabase-js'
import { safetyCheckRepository } from '../../domain/repositories/safetyCheckRepository.js'
import { getOrganizationId } from '../shared/getOrganizationId.js'
import { getUser } from '../shared/getUser.js'
import type { CreateSafetyCheckDto } from '../../domain/dto/safetyCheckDto.js'

export type { CreateSafetyCheckDto }

export function organizationSafetyChecksService(supabase: SupabaseClient) {
  const repo = safetyCheckRepository(supabase)

  async function fetchSafetyChecks(vehicleId: string, userId: string) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.findByVehicle(vehicleId, organizationId)
  }

  async function createSafetyCheck(userId: string, vehicleId: string, dto: CreateSafetyCheckDto) {
    const user = await getUser(supabase, userId)
    return repo.create({
      ...dto,
      user_id: user.id,
      organization_id: user.organization_id,
      vehicle_id: vehicleId,
    })
  }

  async function deleteSafetyCheck(safetyCheckId: string, userId: string) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.remove(safetyCheckId, organizationId)
  }

  return { fetchSafetyChecks, createSafetyCheck, deleteSafetyCheck }
}
