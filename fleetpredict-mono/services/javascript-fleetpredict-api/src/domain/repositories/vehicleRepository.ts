import { SupabaseClient } from '@supabase/supabase-js'
import type { CreateVehicleDto, VehicleFilterDto, VehicleStatus } from '../dto/vehicleDto.js'

const SORTABLE_COLUMNS = new Set([
  'name',
  'make',
  'model',
  'year',
  'license_plate',
  'status',
  'current_mileage',
  'created_at',
  'updated_at',
])

export function vehicleRepository(supabase: SupabaseClient) {
  async function findByOrganization(organizationId: string, filters?: VehicleFilterDto) {
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

    let query = supabase
      .from('vehicles')
      .select('*, safety_checks!left(id, completed_at)', { count: 'exact' })
      .eq('organization_id', organizationId)
      .gte('safety_checks.completed_at', sixMonthsAgo.toISOString())

    if (filters?.status) query = query.eq('status', filters.status)
    if (filters?.make) query = query.eq('make', filters.make)
    if (filters?.search) {
      const s = filters.search.replace(/%/g, '\\%')
      query = query.or(`name.ilike.%${s}%,license_plate.ilike.%${s}%,vin.ilike.%${s}%`)
    }

    const sortCol = filters?.sortBy && SORTABLE_COLUMNS.has(filters.sortBy) ? filters.sortBy : 'name'
    query = query.order(sortCol, { ascending: filters?.sortOrder !== 'desc' })

    if (filters?.page != null && filters?.itemsPerPage != null) {
      const from = (filters.page - 1) * filters.itemsPerPage
      query = query.range(from, from + filters.itemsPerPage - 1)
    }

    const { data, error, count } = await query

    return {
      data:
        data?.map((v) => {
          const { safety_checks, ...vehicle } = v as typeof v & { safety_checks: { id: string; completed_at: string }[] | null }
          return {
            ...vehicle,
            safety_check_current: Array.isArray(safety_checks) && safety_checks.length > 0,
          }
        }) ?? null,
      error,
      count,
    }
  }

  async function create(data: CreateVehicleDto & { user_id: string; organization_id: string }) {
    return supabase.from('vehicles').insert(data).select().single()
  }

  async function update(vehicleId: string, organizationId: string, data: Record<string, unknown>) {
    return supabase
      .from('vehicles')
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq('id', vehicleId)
      .eq('organization_id', organizationId)
      .select()
      .single()
  }

  async function updateStatus(vehicleId: string, organizationId: string, status: VehicleStatus) {
    return supabase
      .from('vehicles')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', vehicleId)
      .eq('organization_id', organizationId)
  }

  async function remove(vehicleId: string, organizationId: string) {
    return supabase.from('vehicles').delete().eq('id', vehicleId).eq('organization_id', organizationId)
  }

  async function findById(vehicleId: string, organizationId: string) {
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

    const { data, error } = await supabase
      .from('vehicles')
      .select('*, safety_checks!left(id, completed_at)')
      .eq('id', vehicleId)
      .eq('organization_id', organizationId)
      .gte('safety_checks.completed_at', sixMonthsAgo.toISOString())
      .single()

    if (error || !data) return { data, error }

    const { safety_checks, ...vehicle } = data as typeof data & { safety_checks: { id: string; completed_at: string }[] | null }
    return {
      data: {
        ...vehicle,
        safety_check_current: Array.isArray(safety_checks) && safety_checks.length > 0,
      },
      error,
    }
  }

  async function findByVin(organizationId: string, vin: string, excludeVehicleId?: string) {
    let query = supabase.from('vehicles').select('id').eq('organization_id', organizationId).eq('vin', vin)

    if (excludeVehicleId) {
      query = query.neq('id', excludeVehicleId)
    }

    return query
  }

  return {
    findByOrganization,
    findById,
    create,
    update,
    updateStatus,
    remove,
    findByVin,
  }
}
