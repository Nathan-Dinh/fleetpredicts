import { SupabaseClient } from '@supabase/supabase-js'
import type { MaintenanceRecordInsertDto, UpdateMaintenanceRecordDto } from '../dto/maintenanceRecordDto.js'

export function maintenanceRecordRepository(supabase: SupabaseClient) {
  async function findByOrganization(organizationId: string, vehicleId?: string) {
    let query = supabase
      .from('maintenance_records')
      .select('*')
      .eq('organization_id', organizationId)
      .order('service_date', { ascending: false })

    if (vehicleId) query = query.eq('vehicle_id', vehicleId)

    return query
  }

  async function findById(maintenanceRecordId: string, organizationId: string) {
    return supabase
      .from('maintenance_records')
      .select('*')
      .eq('id', maintenanceRecordId)
      .eq('organization_id', organizationId)
      .single()
  }

  async function create(data: MaintenanceRecordInsertDto) {
    return supabase.from('maintenance_records').insert(data).select().single()
  }

  async function update(maintenanceRecordId: string, organizationId: string, data: UpdateMaintenanceRecordDto) {
    return supabase
      .from('maintenance_records')
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq('id', maintenanceRecordId)
      .eq('organization_id', organizationId)
      .select()
      .single()
  }

  async function remove(maintenanceRecordId: string, organizationId: string) {
    return supabase
      .from('maintenance_records')
      .delete()
      .eq('id', maintenanceRecordId)
      .eq('organization_id', organizationId)
  }

  return { findByOrganization, findById, create, update, remove }
}
