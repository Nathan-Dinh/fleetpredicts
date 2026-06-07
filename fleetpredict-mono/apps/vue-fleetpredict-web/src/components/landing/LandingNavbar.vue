<template>
  <nav class="navbar" :class="{ scrolled: isScrolled }">
    <v-container>
      <div class="d-flex align-center justify-space-between">
        <div class="d-flex align-center ga-2 logo-wrapper">
          <div class="logo-icon">
            <v-icon icon="mdi-truck-fast" size="20" color="white" />
          </div>
          <span class="logo-text text-h6 font-weight-bold">FleetPredict</span>
        </div>
        <div class="d-none d-md-flex align-center ga-6">
          <a href="#how-it-works" class="nav-link" @click="scrollToSection($event, 'how-it-works')">How it Works</a>
          <a href="#features" class="nav-link" @click="scrollToSection($event, 'features')">Features</a>
          <a href="#benefits" class="nav-link" @click="scrollToSection($event, 'benefits')">Benefits</a>
          <a href="#for-teams" class="nav-link" @click="scrollToSection($event, 'for-teams')">For Teams</a>
        </div>
        <div class="d-flex ga-2 align-center">
          <v-btn color="primary" variant="flat" rounded="pill" class="text-none px-6 d-none d-sm-flex" @click="login">
            Sign In
          </v-btn>
          <v-btn icon variant="text" class="d-flex d-md-none mobile-menu-btn" @click="mobileDrawer = true">
            <v-icon icon="mdi-menu" />
          </v-btn>
        </div>
      </div>
    </v-container>
  </nav>

  <v-navigation-drawer v-model="mobileDrawer" location="right" temporary class="mobile-drawer">
    <div class="pa-4">
      <div class="d-flex align-center justify-space-between mb-6">
        <div class="d-flex align-center ga-2">
          <div class="logo-icon">
            <v-icon icon="mdi-truck-fast" size="20" color="white" />
          </div>
          <span class="text-h6 font-weight-bold">FleetPredict</span>
        </div>
        <v-btn icon variant="text" size="small" @click="mobileDrawer = false">
          <v-icon icon="mdi-close" />
        </v-btn>
      </div>
      <v-list nav class="mobile-nav-list">
        <v-list-item @click="scrollToSection($event, 'how-it-works')">
          <template #prepend>
            <v-icon icon="mdi-cog-outline" size="20" />
          </template>
          <v-list-item-title>How it Works</v-list-item-title>
        </v-list-item>
        <v-list-item @click="scrollToSection($event, 'features')">
          <template #prepend>
            <v-icon icon="mdi-star-four-points" size="20" />
          </template>
          <v-list-item-title>Features</v-list-item-title>
        </v-list-item>
        <v-list-item @click="scrollToSection($event, 'benefits')">
          <template #prepend>
            <v-icon icon="mdi-trending-up" size="20" />
          </template>
          <v-list-item-title>Benefits</v-list-item-title>
        </v-list-item>
        <v-list-item @click="scrollToSection($event, 'for-teams')">
          <template #prepend>
            <v-icon icon="mdi-account-group-outline" size="20" />
          </template>
          <v-list-item-title>For Teams</v-list-item-title>
        </v-list-item>
      </v-list>
      <v-divider class="my-4" />
      <div class="d-flex flex-column ga-2">
        <v-btn color="primary" variant="flat" block class="text-none" @click="login"> Sign In </v-btn>
      </div>
    </div>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
import { useAuth } from '@/composables/api/auth0/useAuth'

const { login } = useAuth()
const isScrolled = ref(false)
const mobileDrawer = ref(false)

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

function handleScroll() {
  isScrolled.value = window.scrollY > 50
}

function scrollToSection(event: MouseEvent | KeyboardEvent, sectionId: string) {
  event.preventDefault()
  const element = document.getElementById(sectionId)
  if (element) {
    const navbarHeight = 80
    const elementPosition = element.getBoundingClientRect().top + window.scrollY
    window.scrollTo({
      top: elementPosition - navbarHeight,
      behavior: 'smooth',
    })
  }
  mobileDrawer.value = false
}
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  padding: 1rem 0;
  transition: all 0.3s ease;
}

.navbar.scrolled {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(12px);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.logo-icon {
  width: 38px;
  height: 38px;
  border-radius: 14px;
  background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-text {
  color: white;
  transition: color 0.3s ease;
}

.navbar.scrolled .logo-text {
  color: #1e293b;
}

.nav-link {
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  transition: color 0.3s ease;
}

.nav-link:hover {
  color: white;
}

.navbar.scrolled .nav-link {
  color: rgba(0, 0, 0, 0.7);
}

.navbar.scrolled .nav-link:hover {
  color: #0ea5e9;
}

.mobile-menu-btn {
  color: white !important;
}

.navbar.scrolled .mobile-menu-btn {
  color: rgba(0, 0, 0, 0.7) !important;
}

.mobile-drawer {
  background: white;
}

.mobile-nav-list .v-list-item {
  border-radius: 16px;
  margin-bottom: 6px;
}

.mobile-nav-list .v-list-item:hover {
  background: rgba(14, 165, 233, 0.08);
}
</style>
