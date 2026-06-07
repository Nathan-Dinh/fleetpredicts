<template>
  <section class="hero-section">
    <v-container class="hero-content">
      <v-row align="center" justify="center">
        <v-col cols="12" lg="10" xl="8" class="text-center">
          <p class="hero-eyebrow mb-8">AI-Powered Fleet Analytics</p>
          <h1 class="hero-title mb-8">
            Predict. Optimize.<br />
            <span class="hero-title-accent">Save.</span>
          </h1>
          <p class="hero-subtitle mb-12 mx-auto">
            Transform your fleet operations with intelligent fuel efficiency predictions and proactive maintenance
            insights.
          </p>
          <div class="d-flex justify-center ga-4 flex-wrap">
            <v-btn color="white" size="x-large" rounded="pill" class="text-primary px-10" elevation="0" @click="login">
              Start Free Trial
              <v-icon end>mdi-arrow-right</v-icon>
            </v-btn>
            <v-btn
              variant="outlined"
              color="white"
              size="x-large"
              rounded="pill"
              class="px-10"
              @click="scrollToSection('how-it-works')"
            >
              See How It Works
            </v-btn>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </section>
</template>

<script setup lang="ts">
import { useAuth } from '@/composables/api/auth0/useAuth'

const { login } = useAuth()

function scrollToSection(sectionId: string) {
  const element = document.getElementById(sectionId)
  if (element) {
    const navbarHeight = 80
    const elementPosition = element.getBoundingClientRect().top + window.scrollY
    window.scrollTo({
      top: elementPosition - navbarHeight,
      behavior: 'smooth',
    })
  }
}
</script>

<style scoped>
.hero-section {
  position: relative;
  min-height: 100vh;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  display: flex;
  align-items: center;
  padding-top: 100px;
  padding-bottom: 100px;
}

.hero-content {
  position: relative;
  z-index: 1;
}

.hero-eyebrow {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.875rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.15em;
}

.hero-title {
  font-size: clamp(3rem, 8vw, 5.5rem);
  font-weight: 700;
  color: white;
  line-height: 1;
  letter-spacing: -0.03em;
}

.hero-title-accent {
  color: #38bdf8;
}

.hero-subtitle {
  color: rgba(255, 255, 255, 0.7);
  max-width: 540px;
  font-size: 1.25rem;
  line-height: 1.7;
  font-weight: 400;
}
</style>
