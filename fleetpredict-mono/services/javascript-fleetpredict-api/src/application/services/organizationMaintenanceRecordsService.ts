import { SupabaseClient } from '@supabase/supabase-js'
import { maintenanceRecordRepository } from '../../domain/repositories/maintenanceRecordRepository.js'
import { getOrganizationId } from '../shared/getOrganizationId.js'
import type { CreateMaintenanceRecordDto, UpdateMaintenanceRecordDto } from '../../domain/dto/maintenanceRecordDto.js'

export type { CreateMaintenanceRecordDto, UpdateMaintenanceRecordDto }

export function organizationMaintenanceRecordsService(supabase: SupabaseClient) {
  const repo = maintenanceRecordRepository(supabase)

  async function fetchMaintenanceRecords(userId: string, vehicleId?: string) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.findByOrganization(organizationId, vehicleId)
  }

  async function fetchMaintenanceRecord(maintenanceRecordId: string, userId: string) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.findById(maintenanceRecordId, organizationId)
  }

  async function createMaintenanceRecord(userId: string, dto: CreateMaintenanceRecordDto) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.create({
      ...dto,
      organization_id: organizationId,
    })
  }

  async function updateMaintenanceRecord(maintenanceRecordId: string, userId: string, dto: UpdateMaintenanceRecordDto) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.update(maintenanceRecordId, organizationId, dto)
  }

  async function deleteMaintenanceRecord(maintenanceRecordId: string, userId: string) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.remove(maintenanceRecordId, organizationId)
  }

  return {
    fetchMaintenanceRecords,
    fetchMaintenanceRecord,
    createMaintenanceRecord,
    updateMaintenanceRecord,
    deleteMaintenanceRecord,
  }
}
