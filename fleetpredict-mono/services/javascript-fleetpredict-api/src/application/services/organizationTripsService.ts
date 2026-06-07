import { SupabaseClient } from '@supabase/supabase-js'
import { tripRepository } from '../../domain/repositories/tripRepository.js'
import { getOrganizationId } from '../shared/getOrganizationId.js'
import { getUser } from '../shared/getUser.js'
import type { CreateTripDto, UpdateTripDto, TripFilterDto } from '../../domain/dto/tripDto.js'

export type MemberTripFilterDto = Omit<TripFilterDto, 'driverId' | 'vehicleId'>
export type { CreateTripDto, UpdateTripDto, TripFilterDto }

const DEFAULT_REIMBURSEMENT_RATE = 67

export function tripsService(supabase: SupabaseClient) {
  const repo = tripRepository(supabase)

  async function getReimbursementRate(organizationId: string): Promise<number> {
    const { data } = await supabase
      .from('organizations')
      .select('reimbursement_rate')
      .eq('id', organizationId)
      .single()

    return data?.reimbursement_rate ?? DEFAULT_REIMBURSEMENT_RATE
  }

  async function fetchTrips(userId: string, filters?: TripFilterDto) {
    const organizationId = await getOrganizationId(supabase, userId)
    const { data, count, error } = await repo.findByOrganization(organizationId, filters)
    return { data, total: count ?? data?.length ?? 0, error }
  }

  async function createTrip(userId: string, input: CreateTripDto) {
    const user = await getUser(supabase, userId)
    const reimbursementRate = await getReimbursementRate(user.organization_id)
    return repo.create({
      ...input,
      user_id: user.id,
      organization_id: user.organization_id,
      reimbursement_rate: reimbursementRate,
    })
  }

  async function updateTrip(tripId: string, userId: string, input: UpdateTripDto) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.update(tripId, organizationId, { ...input })
  }

  async function fetchTrip(tripId: string, userId: string) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.findById(tripId, organizationId)
  }

  async function deleteTrip(tripId: string, userId: string) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.remove(tripId, organizationId)
  }

  async function fetchMemberTrips(userId: string, filters?: MemberTripFilterDto) {
    const user = await getUser(supabase, userId)
    const { data, count, error } = await repo.findByOrganization(user.organization_id, { ...filters, driverId: user.id })
    return { data, total: count ?? data?.length ?? 0, error }
  }

  return {
    fetchTrips,
    fetchTrip,
    fetchMemberTrips,
    createTrip,
    updateTrip,
    deleteTrip,
  }
}
