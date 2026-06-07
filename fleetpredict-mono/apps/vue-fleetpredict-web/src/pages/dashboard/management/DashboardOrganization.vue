<template>
  <div class="max-w-350! mx-auto! pt-16! max-sm:pt-14! pb-6! px-6! max-lg:px-4! max-sm:px-3!">
    <!-- Page Header -->
    <div class="flex! flex-col! gap-5!">
      <!-- Organization Info -->
      <div class="bg-surface! rounded-sm! border! border-border! overflow-hidden!">
        <div class="p-4! px-5! pb-5!">
          <div class="flex! items-start! gap-4! max-sm:flex-col!">
            <div
              class="w-16! h-16! rounded-sm! bg-linear-to-br! from-amber-500! to-amber-700! text-white! text-xl! font-bold! flex! items-center! justify-center! shrink-0!"
            >
              <v-icon icon="mdi-domain" size="32" />
            </div>
            <div class="flex-1! min-w-0!">
              <div>
                <label class="text-xs! font-semibold! text-muted! uppercase! tracking-wide! block! mb-1!"
                  >Organization Name</label
                >
                <p class="text-lg! font-bold! text-primary! m-0! mb-4!">{{ organizationName }}</p>
              </div>
              <div>
                <label class="text-xs! font-semibold! text-muted! uppercase! tracking-wide! block! mb-1.5!"
                  >Your Role</label
                >
                <div class="flex! items-center! gap-2! flex-wrap!">
                  <v-chip :color="getRoleChipColor(currentRole)" size="small" variant="flat" class="capitalize!">
                    <v-icon :icon="getRoleIcon(currentRole)" size="14" class="mr-1!" />
                    {{ currentRole }}
                  </v-chip>
                  <span class="text-sm! text-muted!">{{ getRoleDescription(currentRole) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Fleet Settings -->
      <div class="bg-surface! rounded-sm! border! border-border! overflow-hidden!">
        <div class="flex! items-center! gap-2.5! pt-4! px-5!">
          <div class="w-8! h-8! rounded-sm! flex! items-center! justify-center! text-white! bg-orange-600!">
            <v-icon icon="mdi-gas-station" size="20" />
          </div>
          <h2 class="text-[15px]! font-bold! text-primary! m-0!">Fleet Settings</h2>
        </div>
        <div class="p-4! px-5! pb-5!">
          <div class="flex! gap-3! max-sm:flex-col! items-end!">
            <v-text-field
              v-model.number="fuelPriceInput"
              label="Fuel Price Per Gallon ($)"
              type="number"
              min="0"
              max="20"
              step="0.01"
              placeholder="e.g., 3.50"
              variant="outlined"
              density="compact"
              hide-details="auto"
              class="flex-1! org-input"
            />
            <v-btn
              color="amber-darken-1"
              variant="flat"
              size="default"
              class="h-10!"
              :loading="savingSettings"
              @click="handleSaveSettings"
            >
              <v-icon icon="mdi-content-save" size="18" class="mr-1!" />
              Save
            </v-btn>
          </div>
          <p class="text-xs! text-muted! mt-3! m-0!">
            This fuel price is used to estimate fuel costs when calculating optimized routes.
          </p>
        </div>
      </div>

      <!-- Invite Members -->
      <div class="bg-surface! rounded-sm! border! border-border! overflow-hidden!">
        <div class="flex! items-center! gap-2.5! pt-4! px-5!">
          <div class="w-8! h-8! rounded-sm! flex! items-center! justify-center! text-white! bg-emerald-600!">
            <v-icon icon="mdi-account-plus-outline" size="20" />
          </div>
          <h2 class="text-[15px]! font-bold! text-primary! m-0!">Invite Members</h2>
        </div>
        <div class="p-4! px-5! pb-5!">
          <div class="flex! gap-3! max-sm:flex-col!">
            <v-text-field
              v-model="inviteEmail"
              variant="outlined"
              density="compact"
              :rules="[emailRule]"
              hide-details="auto"
              placeholder="Enter email address"
              class="flex-1! org-input"
            />
            <v-select
              v-model="inviteRole"
              :items="roles"
              variant="outlined"
              density="compact"
              hide-details
              class="w-36! max-sm:w-full! org-input"
            />
            <v-btn
              color="amber-darken-1"
              variant="flat"
              size="default"
              class="h-10!"
              :loading="loading"
              @click="handleInvite"
            >
              <v-icon icon="mdi-send" size="18" class="mr-1!" />
              Invite
            </v-btn>
          </div>
          <p class="text-xs! text-muted! mt-3! m-0!">
            Invited members will receive an email to join your organization.
          </p>
        </div>
      </div>

      <!-- Team Members -->
      <div class="bg-surface! rounded-sm! border! border-border! overflow-hidden!">
        <div class="flex! items-center! justify-between! pt-4! px-5!">
          <div class="flex! items-center! gap-2.5!">
            <div class="w-8! h-8! rounded-sm! flex! items-center! justify-center! text-white! bg-blue-600!">
              <v-icon icon="mdi-account-group" size="20" />
            </div>
            <h2 class="text-[15px]! font-bold! text-primary! m-0!">Team Members</h2>
            <v-chip size="x-small" color="grey" variant="flat">{{ teamMembers.length }}</v-chip>
          </div>
        </div>
        <div class="pb-2!">
          <OrganizationMembersTable
            :items="teamMembers"
            :loading="loading"
            :current-user-email="userEmail"
            @remove="remove"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useOrganization } from '@/composables/api/core/organization/useOrganization'
import { useAuth0 } from '@auth0/auth0-vue'
import { useAuthStore } from '@/stores/auth'
import {
  ROLES,
  EMAIL_REGEX,
  emailRule,
  ROLE_CHIP_COLORS,
  ROLE_ICONS,
  ROLE_DESCRIPTIONS,
} from '@/constants/dashboardOrganizationConstants'
import OrganizationMembersTable from '@/components/dashboard/tables/OrganizationMembersTable.vue'

import { useNotification } from '@/composables/infrastructure/useNotification'

const {
  members: teamMembers,
  loading,
  inviteEmail,
  inviteRole,
  invite,
  remove,
  fetchOrganization,
  updateOrganizationSettings,
} = useOrganization()
const { user } = useAuth0()
const authStore = useAuthStore()
const notification = useNotification()

const userEmail = computed(() => user.value?.email)
const organizationName = computed(() => authStore.organizationName ?? '—')
const currentRole = computed(() => authStore.role ?? 'member')
const roles = ROLES

const fuelPriceInput = ref<number | undefined>(undefined)
const savingSettings = ref(false)

onMounted(async () => {
  const { data } = await fetchOrganization()
  if (data?.fuel_price_per_gallon != null) {
    fuelPriceInput.value = data.fuel_price_per_gallon
  }
})

async function handleSaveSettings() {
  savingSettings.value = true
  const { error } = await updateOrganizationSettings({
    fuel_price_per_gallon: fuelPriceInput.value ?? null,
  })
  savingSettings.value = false

  if (error) {
    notification.error('Failed to save settings')
  } else {
    notification.success('Fleet settings saved')
  }
}

async function handleInvite() {
  if (!inviteEmail.value || !EMAIL_REGEX.test(inviteEmail.value)) return
  await invite()
}

const getRoleChipColor = (role: string) => ROLE_CHIP_COLORS[role] ?? 'grey'
const getRoleIcon = (role: string) => ROLE_ICONS[role] ?? 'mdi-account'
const getRoleDescription = (role: string) => ROLE_DESCRIPTIONS[role] ?? ''
</script>
