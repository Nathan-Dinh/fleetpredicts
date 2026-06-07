import { SupabaseClient } from '@supabase/supabase-js'
import type { CreateOrganizationUserDto, UpdateOrganizationUserDto, OrganizationUserFilterDto } from '../dto/organizationUserDto.js'

const SORTABLE_COLUMNS = new Set(['first_name', 'last_name', 'email', 'role', 'created_at'])

export function organizationUserRepository(supabase: SupabaseClient) {
  async function findByOrganization(organizationId: string, filters?: OrganizationUserFilterDto) {
    let query = supabase
      .from('users')
      .select('*', { count: 'exact' })
      .eq('organization_id', organizationId)

    if (filters?.role) query = query.eq('role', filters.role)
    if (filters?.search) {
      const s = filters.search.replace(/%/g, '\\%')
      query = query.or(`first_name.ilike.%${s}%,last_name.ilike.%${s}%,email.ilike.%${s}%`)
    }

    const sortCol = filters?.sortBy && SORTABLE_COLUMNS.has(filters.sortBy) ? filters.sortBy : 'first_name'
    query = query.order(sortCol, { ascending: filters?.sortOrder !== 'desc' })

    if (filters?.page != null && filters?.itemsPerPage != null) {
      const from = (filters.page - 1) * filters.itemsPerPage
      query = query.range(from, from + filters.itemsPerPage - 1)
    }

    return query
  }

  async function findById(userId: string, organizationId: string) {
    return supabase.from('users').select('*').eq('id', userId).eq('organization_id', organizationId).single()
  }

  async function update(userId: string, organizationId: string, data: UpdateOrganizationUserDto) {
    return supabase
      .from('users')
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .eq('organization_id', organizationId)
      .select()
      .single()
  }

  async function create(data: CreateOrganizationUserDto) {
    return supabase.from('users').insert(data).select().single()
  }

  async function remove(userId: string, organizationId: string) {
    return supabase.from('users').delete().eq('id', userId).eq('organization_id', organizationId)
  }

  async function findBySub(sub: string) {
    return supabase
      .from('users')
      .select('id, user_id, organization_id, email, first_name, last_name, role, created_at')
      .eq('user_id', sub)
      .single()
  }

  return { findByOrganization, findById, findBySub, create, update, remove }
}
