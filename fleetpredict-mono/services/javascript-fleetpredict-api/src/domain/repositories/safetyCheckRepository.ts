import { SupabaseClient } from '@supabase/supabase-js'
import type { SafetyCheckInsertDto } from '../dto/safetyCheckDto.js'

export function safetyCheckRepository(supabase: SupabaseClient) {
  async function findByVehicle(vehicleId: string, organizationId: string) {
    return supabase
      .from('safety_checks')
      .select('*')
      .eq('vehicle_id', vehicleId)
      .eq('organization_id', organizationId)
      .order('completed_at', { ascending: false })
  }

  async function create(data: SafetyCheckInsertDto) {
    return supabase.from('safety_checks').insert(data).select().single()
  }

  async function remove(safetyCheckId: string, organizationId: string) {
    return supabase
      .from('safety_checks')
      .delete()
      .eq('id', safetyCheckId)
      .eq('organization_id', organizationId)
  }

  return { findByVehicle, create, remove }
}
