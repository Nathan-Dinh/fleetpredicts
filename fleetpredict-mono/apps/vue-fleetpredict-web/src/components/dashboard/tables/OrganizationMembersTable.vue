<template>
  <v-data-table
    :headers="ORGANIZATION_TABLE_HEADERS"
    :items="items"
    :loading="loading"
    density="comfortable"
    hide-default-footer
    class="members-table"
  >
    <template #item.member="{ item }">
      <div class="flex! items-center! gap-3! py-1!">
        <div
          class="w-9! h-9! rounded-sm! text-white! text-xs! font-bold! flex! items-center! justify-center! shrink-0!"
          :class="getRoleColor(item.role)"
        >
          {{ getInitials(item) }}
        </div>
        <div class="min-w-0!">
          <div class="flex! items-center! gap-1.5! flex-wrap!">
            <span class="text-sm! font-medium! text-primary!">{{ getDisplayName(item) }}</span>
            <v-chip v-if="item.email === currentUserEmail" size="x-small" color="amber" variant="flat">You</v-chip>
          </div>
          <span class="text-xs! text-muted!">{{ item.email }}</span>
        </div>
      </div>
    </template>

    <template #item.role="{ item }">
      <v-chip :color="getRoleChipColor(item.role)" size="small" variant="flat" class="capitalize!">{{
        item.role
      }}</v-chip>
    </template>

    <template #item.actions="{ item }">
      <v-btn
        v-if="item.email !== currentUserEmail && item.role !== 'owner'"
        icon
        size="x-small"
        variant="text"
        color="red"
        @click="emit('remove', item.id)"
      >
        <v-icon icon="mdi-close" size="16" />
      </v-btn>
    </template>

    <template #loading>
      <v-skeleton-loader type="table-row@4" />
    </template>
  </v-data-table>
</template>

<script setup lang="ts">
import { type Member } from '@/composables/api/core/organization/useOrganization'
import { getMemberInitials as getInitials } from '@/utils/memberFormatters'
import { ROLE_BG_COLORS, ROLE_CHIP_COLORS } from '@/constants/dashboardOrganizationConstants'
import { ORGANIZATION_TABLE_HEADERS } from '@/constants/tableHeaders'

defineProps<{
  items: Member[]
  loading: boolean
  currentUserEmail: string | undefined
}>()

const emit = defineEmits<{
  remove: [id: string]
}>()

const getRoleColor = (role: string) => ROLE_BG_COLORS[role] ?? 'bg-slate-500'
const getRoleChipColor = (role: string) => ROLE_CHIP_COLORS[role] ?? 'grey'

function getDisplayName(member: Member) {
  const name = `${member.first_name ?? ''} ${member.last_name ?? ''}`.trim()
  return name || member.email.split('@')[0]
}
</script>
