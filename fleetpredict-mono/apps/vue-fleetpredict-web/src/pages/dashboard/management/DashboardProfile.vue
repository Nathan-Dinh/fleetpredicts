<template>
  <div class="max-w-350! mx-auto! pt-16! max-sm:pt-14! pb-6! px-6! max-lg:px-4! max-sm:px-3!">
    <div class="flex! flex-col! gap-5!">
      <!-- Profile Info -->
      <div class="bg-surface! rounded-sm! border! border-border! overflow-hidden!">
        <div class="flex! items-center! gap-2.5! pt-4! px-5!">
          <div class="w-8! h-8! rounded-sm! flex! items-center! justify-center! text-white! bg-amber-600!">
            <v-icon icon="mdi-account" size="20" />
          </div>
          <h2 class="text-[15px]! font-bold! text-primary! m-0!">Profile</h2>
        </div>
        <div class="p-4! px-5! pb-5!">
          <div class="flex! flex-col! gap-4!">
            <div class="flex! gap-3! max-sm:flex-col!">
              <div class="flex-1!">
                <label class="text-xs! font-semibold! text-muted! uppercase! tracking-wide! block! mb-2!">
                  First Name
                </label>
                <v-text-field
                  v-model="firstName"
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  placeholder="Enter your first name"
                  class="org-input"
                />
              </div>
              <div class="flex-1!">
                <label class="text-xs! font-semibold! text-muted! uppercase! tracking-wide! block! mb-2!">
                  Last Name
                </label>
                <v-text-field
                  v-model="lastName"
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  placeholder="Enter your last name"
                  class="org-input"
                />
              </div>
            </div>
            <div class="flex! justify-end!">
              <v-btn
                color="amber-darken-1"
                variant="flat"
                size="default"
                class="h-10!"
                :loading="loading"
                @click="updateMe"
              >
                Save
              </v-btn>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useProfile } from '@/composables/api/core/auth/useProfile'

const { firstName, lastName, loading, updateMe } = useProfile()
</script>
