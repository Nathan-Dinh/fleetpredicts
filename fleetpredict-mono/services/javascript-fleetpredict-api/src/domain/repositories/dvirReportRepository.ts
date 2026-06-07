import { SupabaseClient } from '@supabase/supabase-js'
import type { CreateDvirReportDto, UpdateDvirReportDto } from '../dto/dvirReportDto.js'

export function dvirReportRepository(supabase: SupabaseClient) {
  async function findByTripId(tripId: string) {
    return supabase
      .from('dvir_reports')
      .select('*')
      .eq('trip_id', tripId)
      .maybeSingle()
  }

  async function create(data: CreateDvirReportDto) {
    return supabase.from('dvir_reports').insert(data).select().single()
  }

  async function update(id: string, data: UpdateDvirReportDto) {
    return supabase
      .from('dvir_reports')
      .update(data)
      .eq('id', id)
      .select()
      .single()
  }

  async function findByVehicleId(vehicleId: string, organizationId: string) {
    return supabase
      .from('trips')
      .select(
        'id, date, purpose, distance_miles, driver:users!driver_id(first_name, last_name), dvir_reports!inner(id, tire_status, brake_status, battery_status, completed_at)',
      )
      .eq('vehicle_id', vehicleId)
      .eq('organization_id', organizationId)
      .order('date', { ascending: false })
  }

  return { findByTripId, findByVehicleId, create, update }
}
