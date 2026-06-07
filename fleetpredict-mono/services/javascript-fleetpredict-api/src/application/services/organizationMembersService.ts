import { SupabaseClient } from '@supabase/supabase-js'
import { USER_ROLES } from '../../constants/userRoles.js'
import type { InviteMemberDto } from '../../domain/dto/memberDto.js'
import { memberRepository } from '../../domain/repositories/memberRepository.js'
import {
  createAuth0User,
  sendPasswordResetEmail,
  deleteAuth0User,
} from '../../infrastructure/auth0/auth0Management.js'
import { AppError } from '../../infrastructure/types/errorTypes.js'
import { getOrganizationId } from '../shared/getOrganizationId.js'

export type { InviteMemberDto }

export function membersService(supabase: SupabaseClient) {
  const repo = memberRepository(supabase)

  async function fetchMembers(userId: string) {
    const organizationId = await getOrganizationId(supabase, userId)
    return repo.findByOrganization(organizationId)
  }

  async function inviteMember(userId: string, input: InviteMemberDto) {
    const organizationId = await getOrganizationId(supabase, userId)

    const { userId: auth0UserId } = await createAuth0User(input.email)

    await sendPasswordResetEmail(input.email)

    const result = await repo.create({
      ...input,
      user_id: auth0UserId,
      organization_id: organizationId,
      first_name: '',
      last_name: '',
    })

    if (result.error) {
      await deleteAuth0User(auth0UserId)
    }

    return result
  }

  async function deleteMember(memberId: string, userId: string) {
    const organizationId = await getOrganizationId(supabase, userId)

    const { data: member, error: fetchError } = await repo.findById(memberId, organizationId)
    if (fetchError || !member) throw new AppError(404, 'Member not found')
    if (member.role === USER_ROLES.OWNER) throw new AppError(403, 'Cannot remove the organization owner')

    const result = await repo.remove(memberId, organizationId)
    if (!result.error) await deleteAuth0User(member.user_id)

    return result
  }

  return {
    fetchMembers,
    inviteMember,
    deleteMember,
  }
}
