import { UUID } from 'node:crypto'
import { SupabaseClient } from '@supabase/supabase-js'
import { organizationRepository } from '../../domain/repositories/organizationRepository.js'
import { getOrganizationId } from '../shared/getOrganizationId.js'

export function organizationService(supabase: SupabaseClient) {
  const repo = organizationRepository(supabase)

  async function createOrganization(auth0_org_id: UUID) {
    return repo.createOrganization({ auth0_org_id })
  }

  async function fetchOrganizationByAuth0Id(auth0OrgId: string) {
    return repo.findByAuth0OrgId(auth0OrgId)
  }

  async function fetchCurrentOrganization(userId: string) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.findById(organizationId)
  }

  async function updateSettings(userId: string, settings: { fuel_price_per_gallon?: number | null }) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.updateSettings(organizationId, settings)
  }

  return { createOrganization, fetchOrganizationByAuth0Id, fetchCurrentOrganization, updateSettings }
}
