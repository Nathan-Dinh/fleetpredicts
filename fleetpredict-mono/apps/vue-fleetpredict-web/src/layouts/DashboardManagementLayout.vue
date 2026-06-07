<template>
  <v-app>
    <div class="flex flex-col h-screen overflow-hidden">
      <DashboardHeader @toggle-mobile-nav="toggleMobileNav" />
      <div class="flex flex-1 min-h-0">
        <DashboardSideNav ref="sideNavRef" />
        <main class="flex-1 overflow-y-auto! overflow-x-hidden! bg-surface-variant! text-primary">
          <router-view />
        </main>
      </div>
    </div>
    <AppNotification />
  </v-app>
</template>

<script setup lang="ts">
import DashboardSideNav from '@/components/dashboard/DashboardSideNav.vue'
import AppNotification from '@/components/AppNotification.vue'
import { useTheme } from '@/composables/infrastructure/useTheme'
import { useNavigationStore } from '@/stores/navigation'

const { initTheme } = useTheme()
const { setNavMode } = useNavigationStore()

const SIDEBAR_WIDTH = 48

const sidebarWidth = ref(SIDEBAR_WIDTH)
const isMobile = ref(false)

provide('sidebarWidth', sidebarWidth)

onMounted(() => {
  initTheme()
  setNavMode('management')
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})

function checkMobile() {
  isMobile.value = window.innerWidth < 768
  sidebarWidth.value = isMobile.value ? 0 : SIDEBAR_WIDTH
}

const sideNavRef = ref<{ toggleMobile: () => void } | null>(null)

function toggleMobileNav() {
  sideNavRef.value?.toggleMobile()
}
</script>
