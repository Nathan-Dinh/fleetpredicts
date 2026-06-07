import { ref, onMounted } from 'vue'
import { useApiRequestHandler } from '@/composables/api/useApiRequest'
import { useNotification } from '@/composables/infrastructure/useNotification'

export interface Member {
  id: string
  first_name: string | null
  last_name: string | null
  email: string
  role: string
}

interface ApiResponse<T> {
  success: boolean
  data: T
}

export function useOrganization() {
  const loading = ref(false)
  const notification = useNotification()

  const members = ref<Member[]>([])
  const inviteEmail = ref('')
  const inviteRole = ref<'admin' | 'member'>('member')

  async function fetchMembers() {
    loading.value = true

    const { data, error } = await useApiRequestHandler('/members').core().organization().get<ApiResponse<Member[]>>()

    loading.value = false
    return { data: data?.data ?? null, error }
  }

  async function inviteMember(email: string, role: 'admin' | 'member') {
    loading.value = true

    const { data, error } = await useApiRequestHandler('/members', { body: { email, role } })
      .core()
      .organization()
      .post<ApiResponse<Member>>()

    loading.value = false
    return { data: data?.data ?? null, error }
  }

  async function deleteMember(memberId: string) {
    loading.value = true

    const { error } = await useApiRequestHandler(`/members/${memberId}`).core().organization().del<void>()

    loading.value = false
    return { error }
  }

  async function invite() {
    const { data, error } = await inviteMember(inviteEmail.value, inviteRole.value)

    if (error) {
      notification.error('Failed to invite member')
    } else if (data) {
      members.value.push(data)
      notification.success('Member invited successfully')
      inviteEmail.value = ''
      inviteRole.value = 'member'
    }
  }

  async function remove(memberId: string) {
    const { error } = await deleteMember(memberId)

    if (error) {
      notification.error('Failed to remove member')
    } else {
      members.value = members.value.filter((m) => m.id !== memberId)
      notification.success('Member removed successfully')
    }
  }

  onMounted(async () => {
    const { data, error } = await fetchMembers()
    if (error) {
      notification.error('Failed to load team members')
    } else if (data) {
      members.value = data
    }
  })

  async function fetchOrganization() {
    const { data, error } = await useApiRequestHandler('/current')
      .core()
      .organization()
      .get<
        ApiResponse<{ id: string; name: string; reimbursement_rate: number; fuel_price_per_gallon: number | null }>
      >()
    return { data: data?.data ?? null, error }
  }

  async function updateOrganizationSettings(settings: { fuel_price_per_gallon?: number | null }) {
    const { data, error } = await useApiRequestHandler('/settings', { body: settings })
      .core()
      .organization()
      .patch<ApiResponse<{ id: string; name: string; fuel_price_per_gallon: number | null }>>()
    return { data: data?.data ?? null, error }
  }

  return {
    loading,
    members,
    inviteEmail,
    inviteRole,
    fetchMembers,
    inviteMember,
    deleteMember,
    invite,
    remove,
    fetchOrganization,
    updateOrganizationSettings,
  }
}
