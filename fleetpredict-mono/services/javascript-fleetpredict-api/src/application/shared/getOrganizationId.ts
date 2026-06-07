import { SupabaseClient } from '@supabase/supabase-js'

export async function getOrganizationId(supabase: SupabaseClient, userId: string): Promise<string> {
  const { data, error } = await supabase
    .from('users')
    .select('organization_id')
    .eq('user_id', userId)
    .single()

  if (error || !data) throw new Error('User not found in any organization')
  return data.organization_id
}
