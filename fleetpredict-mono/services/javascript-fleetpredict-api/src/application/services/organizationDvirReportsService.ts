import { SupabaseClient } from '@supabase/supabase-js'
import { dvirReportRepository } from '../../domain/repositories/dvirReportRepository.js'
import { getOrganizationId } from '../shared/getOrganizationId.js'
import type { CreateDvirReportDto, UpdateDvirReportDto } from '../../domain/dto/dvirReportDto.js'

export type { CreateDvirReportDto, UpdateDvirReportDto }

export function organizationDvirReportsService(supabase: SupabaseClient) {
  const repo = dvirReportRepository(supabase)

  async function verifyTripAccess(tripId: string, organizationId: string) {
    const { data } = await supabase
      .from('trips')
      .select('id')
      .eq('id', tripId)
      .eq('organization_id', organizationId)
      .single()

    if (!data) throw new Error('Trip not found in organization')
  }

  async function fetchDvirReport(userId: string, tripId: string) {
    const organizationId = await getOrganizationId(supabase, userId)
    await verifyTripAccess(tripId, organizationId)
    return repo.findByTripId(tripId)
  }

  async function createDvirReport(userId: string, dto: CreateDvirReportDto) {
    const organizationId = await getOrganizationId(supabase, userId)
    await verifyTripAccess(dto.trip_id, organizationId)
    return repo.create(dto)
  }

  async function updateDvirReport(dvirId: string, userId: string, dto: UpdateDvirReportDto) {
    const organizationId = await getOrganizationId(supabase, userId)

    // Verify dvir exists and its trip belongs to this org
    const { data: dvir } = await supabase
      .from('dvir_reports')
      .select('trip_id')
      .eq('id', dvirId)
      .single()

    if (!dvir) throw new Error('DVIR report not found')

    await verifyTripAccess(dvir.trip_id, organizationId)
    return repo.update(dvirId, dto)
  }

  async function fetchDvirReportsByVehicle(userId: string, vehicleId: string) {
    const organizationId = await getOrganizationId(supabase, userId)

    const { data: vehicle } = await supabase
      .from('vehicles')
      .select('id')
      .eq('id', vehicleId)
      .eq('organization_id', organizationId)
      .single()

    if (!vehicle) throw new Error('Vehicle not found in organization')

    return repo.findByVehicleId(vehicleId, organizationId)
  }

  return {
    fetchDvirReport,
    fetchDvirReportsByVehicle,
    createDvirReport,
    updateDvirReport,
  }
}
