<template>
  <v-select
    v-model="model"
    :items="members"
    :item-title="memberName"
    item-value="id"
    :label="label"
    variant="outlined"
    density="comfortable"
    clearable
  />
</template>

<script setup lang="ts">
interface Member {
  id: string
  first_name: string | null
  last_name: string | null
  email: string
}

const props = withDefaults(
  defineProps<{
    members: Member[]
    label?: string
  }>(),
  { label: 'Driver (optional)' },
)

const model = defineModel<string | null>({ default: null })

import { formatMemberName as memberName } from '@/utils/memberFormatters'
</script>
