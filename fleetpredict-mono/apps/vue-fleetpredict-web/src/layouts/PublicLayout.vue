<template>
  <v-app theme="public">
    <div class="landing-page">
      <LandingNavbar />
      <HeroSection />
      <StatsSection />
      <ProblemsSection />
      <HowItWorksSection />
      <FeaturesSection />
      <BenefitsSection />
      <TargetUsersSection />
      <LandingFooter />
    </div>
    <AppNotification />
  </v-app>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import LandingNavbar from '@/components/landing/LandingNavbar.vue'
import HeroSection from '@/components/landing/HeroSection.vue'
import StatsSection from '@/components/landing/StatsSection.vue'
import ProblemsSection from '@/components/landing/ProblemsSection.vue'
import HowItWorksSection from '@/components/landing/HowItWorksSection.vue'
import FeaturesSection from '@/components/landing/FeaturesSection.vue'
import BenefitsSection from '@/components/landing/BenefitsSection.vue'
import TargetUsersSection from '@/components/landing/TargetUsersSection.vue'
import LandingFooter from '@/components/landing/LandingFooter.vue'
import AppNotification from '@/components/AppNotification.vue'

onMounted(() => {
  document.documentElement.classList.remove('dark', 'content-dark')
})
</script>

<style scoped>
.landing-page {
  overflow-x: hidden;
  background: #fafafa;
  scroll-behavior: smooth;
}
</style>
