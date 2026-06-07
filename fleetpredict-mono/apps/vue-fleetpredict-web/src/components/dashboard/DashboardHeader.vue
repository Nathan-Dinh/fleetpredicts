<template>
  <header class="h-12 bg-surface shrink-0 z-10 shadow-[0_1px_3px_rgba(0,0,0,0.08)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
    <div class="h-full flex items-center justify-between px-4">
      <div class="flex items-center gap-2.5">
        <!-- Mobile menu toggle -->
        <button
          class="md:hidden flex items-center justify-center w-8 h-8 -ml-1 rounded-sm text-secondary hover:bg-border hover:text-primary transition-colors"
          @click="$emit('toggle-mobile-nav')"
        >
          <v-icon icon="mdi-menu" size="20" />
        </button>
        <router-link to="/dashboard" class="flex items-center gap-2 no-underline">
          <div class="w-6 h-6 rounded-sm bg-sky-600 dark:bg-sky-500 flex items-center justify-center">
            <v-icon icon="mdi-truck-fast" size="14" color="white" />
          </div>
          <span class="text-sm font-bold text-primary">FleetPredict</span>
        </router-link>
        <span class="text-slate-300 dark:text-slate-600 text-base font-light">/</span>
        <span class="text-sm font-semibold text-muted">{{ pageTitle }}</span>
      </div>
      <div class="flex items-center">
        <user-avatar />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useNavigationStore } from '@/stores/navigation'

defineEmits<{
  'toggle-mobile-nav': []
}>()

const navigationStore = useNavigationStore()

const pageTitle = computed(() => navigationStore.activeLabel || 'Dashboard')
</script>
