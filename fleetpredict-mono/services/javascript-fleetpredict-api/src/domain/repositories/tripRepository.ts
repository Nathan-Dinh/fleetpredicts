import { SupabaseClient } from '@supabase/supabase-js'
import type { CreateTripDto, TripFilterDto } from '../dto/tripDto.js'

const SORTABLE_COLUMNS = new Set(['date', 'purpose', 'distance_miles', 'reimbursement_rate', 'vehicle_id'])

export function tripRepository(supabase: SupabaseClient) {
  async function findByOrganization(organizationId: string, filters?: TripFilterDto) {
    let query = supabase
      .from('trips')
      .select('*, driver:users!driver_id(id, first_name, last_name, email), vehicle:vehicles!vehicle_id(id, name, make, model)', { count: 'exact' })
      .eq('organization_id', organizationId)

    if (filters?.dateFrom) query = query.gte('date', filters.dateFrom)
    if (filters?.dateTo) query = query.lte('date', filters.dateTo)
    if (filters?.vehicleId) query = query.eq('vehicle_id', filters.vehicleId)
    if (filters?.driverId) query = query.eq('driver_id', filters.driverId)
    if (filters?.search) {
      const s = filters.search.replace(/[\\%_]/g, '\\$&')
      query = query.ilike('purpose', `%${s}%`)
    }

    const sortCol = filters?.sortBy && SORTABLE_COLUMNS.has(filters.sortBy) ? filters.sortBy : 'date'
    query = query.order(sortCol, { ascending: filters?.sortOrder !== 'desc' })

    if (filters?.page != null && filters?.itemsPerPage != null) {
      const from = (filters.page - 1) * filters.itemsPerPage
      const to = from + filters.itemsPerPage - 1
      query = query.range(from, to)
    }

    return query
  }

  async function create(data: CreateTripDto & { user_id: string; organization_id: string; reimbursement_rate: number }) {
    return supabase.from('trips').insert(data).select('*, driver:users!driver_id(id, first_name, last_name, email), vehicle:vehicles!vehicle_id(id, name, make, model)').single()
  }

  async function update(tripId: string, organizationId: string, data: Record<string, unknown>) {
    return supabase
      .from('trips')
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq('id', tripId)
      .eq('organization_id', organizationId)
      .select('*, driver:users!driver_id(id, first_name, last_name, email), vehicle:vehicles!vehicle_id(id, name, make, model)')
      .single()
  }

  async function findById(tripId: string, organizationId: string) {
    return supabase
      .from('trips')
      .select('*, driver:users!driver_id(id, first_name, last_name, email), vehicle:vehicles!vehicle_id(id, name, make, model)')
      .eq('id', tripId)
      .eq('organization_id', organizationId)
      .single()
  }

  async function remove(tripId: string, organizationId: string) {
    return supabase.from('trips').delete().eq('id', tripId).eq('organization_id', organizationId)
  }

  return {
    findByOrganization,
    findById,
    create,
    update,
    remove,
  }
}
