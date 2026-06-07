import { SupabaseClient } from '@supabase/supabase-js'
import type { CreateOrganizationUserDto, UpdateOrganizationUserDto, OrganizationUserFilterDto } from '../../domain/dto/organizationUserDto.js'
import { organizationUserRepository } from '../../domain/repositories/organizationUserRepository.js'
import { getOrganizationId } from '../shared/getOrganizationId.js'

export type { CreateOrganizationUserDto, UpdateOrganizationUserDto, OrganizationUserFilterDto }

export function organizationUserService(supabase: SupabaseClient) {
  const repo = organizationUserRepository(supabase)

  async function createUser(dto: CreateOrganizationUserDto) {
    return repo.create(dto)
  }

  async function fetchUsers(userId: string, filters?: OrganizationUserFilterDto) {
    const organizationId = await getOrganizationId(supabase, userId)
    const { data, count, error } = await repo.findByOrganization(organizationId, filters)
    return { data, total: count ?? data?.length ?? 0, error }
  }

  async function fetchUser(targetUserId: string, requestingUserId: string) {
    const organizationId = await getOrganizationId(supabase, requestingUserId)
    return repo.findById(targetUserId, organizationId)
  }

  async function updateUser(targetUserId: string, requestingUserId: string, dto: UpdateOrganizationUserDto) {
    const organizationId = await getOrganizationId(supabase, requestingUserId)
    return repo.update(targetUserId, organizationId, dto)
  }

  async function removeUser(targetUserId: string, requestingUserId: string) {
    const organizationId = await getOrganizationId(supabase, requestingUserId)
    return repo.remove(targetUserId, organizationId)
  }

  async function fetchMe(sub: string) {
    return repo.findBySub(sub)
  }

  async function updateMe(sub: string, dto: UpdateOrganizationUserDto) {
    const { data: user, error: fetchError } = await repo.findBySub(sub)
    if (fetchError || !user) return { data: null, error: fetchError }
    return repo.update(user.id, user.organization_id, dto)
  }

  return { createUser, fetchUsers, fetchUser, fetchMe, updateMe, updateUser, removeUser }
}
