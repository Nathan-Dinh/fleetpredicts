import { SupabaseClient } from '@supabase/supabase-js'
import type { CreateOrganizationDto } from '../dto/organizationDto.js'

export function organizationRepository(supabase: SupabaseClient) {
  async function createOrganization(data: CreateOrganizationDto) {
    return supabase.from('organizations').insert(data).select().single()
  }

  async function findByAuth0OrgId(auth0OrgId: string) {
    return supabase.from('organizations').select().eq('auth0_org_id', auth0OrgId).maybeSingle()
  }

  async function findById(id: string) {
    return supabase.from('organizations').select('id, name, reimbursement_rate, fuel_price_per_gallon').eq('id', id).single()
  }

  async function updateSettings(id: string, data: Record<string, unknown>) {
    return supabase.from('organizations').update(data).eq('id', id).select('id, name, reimbursement_rate, fuel_price_per_gallon').single()
  }

  return { createOrganization, findByAuth0OrgId, findById, updateSettings }
}
