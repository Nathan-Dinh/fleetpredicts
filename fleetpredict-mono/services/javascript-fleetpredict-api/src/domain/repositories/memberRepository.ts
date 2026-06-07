import { SupabaseClient } from '@supabase/supabase-js'
import type { InviteMemberDto } from '../dto/memberDto.js'

export function memberRepository(supabase: SupabaseClient) {
  async function findByOrganization(organizationId: string) {
    return supabase
      .from('users')
      .select('id, first_name, last_name, email, role, created_at')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: true })
  }

  async function create(data: InviteMemberDto & { organization_id: string; user_id: string; first_name: string; last_name: string }) {
    return supabase.from('users').insert(data).select().single()
  }

  async function findById(memberId: string, organizationId: string) {
    return supabase
      .from('users')
      .select('id, user_id, role')
      .eq('id', memberId)
      .eq('organization_id', organizationId)
      .single()
  }

  async function remove(memberId: string, organizationId: string) {
    return supabase.from('users').delete().eq('id', memberId).eq('organization_id', organizationId)
  }

  return {
    findByOrganization,
    findById,
    create,
    remove,
  }
}
