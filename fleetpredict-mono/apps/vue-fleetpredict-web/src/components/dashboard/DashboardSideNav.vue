<template>
  <div v-if="isMobileOpen" class="fixed inset-0 bg-black/50 z-999 md:hidden" @click="isMobileOpen = false" />
  <aside
    class="bg-surface shadow-[1px_0_0_0_rgba(0,0,0,0.08)] dark:shadow-[1px_0_0_0_rgba(0,0,0,0.3)] ease-in-out max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-1000 max-md:w-64 md:w-12 md:z-100"
    :class="isMobileOpen ? 'max-md:translate-x-0' : 'max-md:-translate-x-full'"
  >
    <nav class="flex-1 py-3 flex flex-col gap-1">
      <!-- Desktop: icon-only -->
      <router-link
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="hidden md:flex items-center justify-center py-2.5! min-h-10 no-underline text-secondary transition-all duration-150 hover:bg-border hover:text-primary"
        :class="isActive(item.to) ? 'bg-brand/10 text-brand!' : ''"
      >
        <v-icon :icon="item.icon" size="20" />
      </router-link>

      <!-- Mobile: full-width links -->
      <router-link
        v-for="item in navItems"
        :key="'mobile-' + item.to"
        :to="item.to"
        class="md:hidden flex items-center gap-3 py-2.5 px-2 mx-1 rounded-sm no-underline min-h-10 text-secondary transition-all duration-150 hover:bg-border hover:text-primary"
        :class="isActive(item.to) ? 'bg-brand/10 text-brand!' : ''"
        @click="isMobileOpen = false"
      >
        <v-icon :icon="item.icon" size="20" class="shrink-0" />
        <span class="text-sm font-medium">{{ item.label }}</span>
      </router-link>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { useNavigationStore } from '@/stores/navigation'

const route = useRoute()
const navigationStore = useNavigationStore()
const navItems = computed(() => navigationStore.navItems)

const isMobileOpen = ref(false)

function isActive(path: string) {
  if (path === '/dashboard' || path === '/member') {
    return route.path === path
  }
  return route.path === path || route.path.startsWith(path + '/')
}

function toggleMobile() {
  isMobileOpen.value = !isMobileOpen.value
}

defineExpose({
  toggleMobile,
  isMobileOpen,
})
</script>
