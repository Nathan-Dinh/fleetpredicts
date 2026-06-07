<template>
  <div class="flex items-center">
    <v-menu :close-on-content-click="false" location="bottom end" :theme="isDark ? 'dark' : 'light'">
      <template #activator="{ props }">
        <button
          v-bind="props"
          class="flex items-center gap-1.5 py-1.5 px-2 rounded-sm cursor-pointer transition-colors hover:bg-border border-none bg-transparent"
        >
          <div
            class="w-7 h-7 rounded-sm bg-amber-700 dark:bg-amber-600 text-white text-xs font-bold flex items-center justify-center"
          >
            {{ userInitials }}
          </div>
          <v-icon icon="mdi-chevron-down" size="16" class="text-muted" />
        </button>
      </template>

      <div class="bg-surface rounded-sm shadow-lg border border-border min-w-64 overflow-hidden">
        <!-- User Info Header -->
        <div class="flex items-center gap-3 p-3! bg-surface-variant!">
          <div
            class="w-10 h-10 rounded-sm bg-amber-600 text-white text-base font-bold flex items-center justify-center shrink-0"
          >
            {{ userInitials }}
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-sm font-semibold truncate text-primary">{{ userEmail }}</div>
            <div class="text-xs text-muted">{{ organizationName ?? 'Loading...' }}</div>
          </div>
        </div>

        <div class="h-px mx-2 my-1 bg-border" />

        <!-- Theme Selection -->
        <div class="p-1.5">
          <div class="px-3 py-2 text-xs font-semibold text-muted uppercase tracking-wide">Theme</div>
          <button
            v-for="mode in themeModes"
            :key="mode.value"
            class="flex items-center gap-3 py-2 px-3 rounded-sm text-secondary text-sm font-medium cursor-pointer transition-colors hover:bg-border w-full border-none bg-transparent text-left"
            :class="{
              'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400': themeMode === mode.value,
            }"
            @click="setTheme(mode.value)"
          >
            <v-icon :icon="mode.icon" size="18" class="text-muted" />
            <span class="flex-1">{{ mode.label }}</span>
            <v-icon
              v-if="themeMode === mode.value"
              icon="mdi-check"
              size="16"
              class="text-amber-600 dark:text-amber-400"
            />
          </button>
        </div>

        <div class="h-px mx-2 my-1 bg-border" />

        <!-- Nav Items -->
        <div class="p-1.5">
          <component
            :is="item.href ? 'a' : 'RouterLink'"
            v-for="item in navItems"
            :key="item.label"
            v-bind="item.href ? { href: item.href, target: '_blank' } : { to: item.to }"
            class="flex items-center gap-3 py-2.5 px-3 rounded-sm no-underline text-secondary text-sm font-medium cursor-pointer transition-colors hover:bg-border w-full min-h-10"
          >
            <v-icon :icon="item.icon" size="18" class="text-muted" />
            <span class="flex-1">{{ item.label }}</span>
            <v-icon v-if="item.href" icon="mdi-open-in-new" size="14" class="text-muted" />
          </component>
        </div>

        <div class="h-px mx-2 my-1 bg-border" />

        <!-- Sign Out -->
        <div class="p-1.5">
          <button
            class="flex items-center gap-3 py-2.5 px-3 rounded-sm text-red-600 dark:text-red-400 text-sm font-medium cursor-pointer transition-colors hover:bg-red-50 dark:hover:bg-red-900/20 w-full border-none bg-transparent text-left min-h-10"
            @click="handleLogout"
          >
            <v-icon icon="mdi-logout" size="18" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </v-menu>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '@/composables/api/auth0/useAuth'
import { useTheme, type ThemeMode } from '@/composables/infrastructure/useTheme'
import { useAuth0 } from '@auth0/auth0-vue'
import { useAuthStore } from '@/stores/auth'
import { formatMemberName, getMemberInitials } from '@/utils/memberFormatters'

const { logout } = useAuth()
const { user } = useAuth0()
const { isDark, themeMode, setTheme } = useTheme()
const authStore = useAuthStore()

const organizationName = computed(() => authStore.organizationName)

const themeModes: Array<{ value: ThemeMode; label: string; icon: string }> = [
  { value: 'light', label: 'Light', icon: 'mdi-weather-sunny' },
  { value: 'dark', label: 'Dark', icon: 'mdi-weather-night' },
]

const canViewOrganization = computed(() => ['owner', 'admin'].includes(authStore.role ?? ''))

const profileRoute = computed(() =>
  authStore.role === 'member' ? '/member/profile' : '/dashboard/profile'
)

const navItems = computed<Array<{ label: string; icon: string; href?: string; to?: string }>>(() => [
  { label: 'Profile', icon: 'mdi-account-circle-outline', to: profileRoute.value },
  ...(canViewOrganization.value ? [{ label: 'Organization', icon: 'mdi-domain', to: '/dashboard/organization' }] : []),
  { label: 'Help & Support', icon: 'mdi-help-circle-outline', href: 'https://docs.fleetpredict.com' },
])

const memberInfo = computed(() => ({
  first_name: authStore.profile?.first_name ?? null,
  last_name: authStore.profile?.last_name ?? null,
  email: user.value?.email ?? '',
}))

const userEmail = computed(() => formatMemberName(memberInfo.value) || 'User')

const userInitials = computed(() => getMemberInitials(memberInfo.value))

function handleLogout() {
  logout()
}
</script>
