import { SupabaseClient } from '@supabase/supabase-js'

export async function getUser(supabase: SupabaseClient, authUserId: string): Promise<{ id: string; organization_id: string }> {
  const { data, error } = await supabase
    .from('users')
    .select('id, organization_id')
    .eq('user_id', authUserId)
    .single()

  if (error || !data) throw new Error('User not found')
  return data
}
