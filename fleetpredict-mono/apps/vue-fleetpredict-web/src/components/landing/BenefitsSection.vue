<template>
  <section id="benefits" class="benefits-section">
    <v-container>
      <v-row align="center">
        <v-col cols="12" md="5" class="mb-10 mb-md-0">
          <h2 class="benefits-title mb-6">Built for<br />Real Results</h2>
          <p class="benefits-subtitle mb-10">
            Our AI-driven platform delivers measurable improvements to your bottom line from day one.
          </p>
          <v-btn color="white" size="large" rounded="pill" class="text-primary px-10" @click="login">
            Get Started Free
            <v-icon end>mdi-arrow-right</v-icon>
          </v-btn>
        </v-col>
        <v-col cols="12" md="7">
          <v-row>
            <v-col v-for="benefit in benefits" :key="benefit.title" cols="12" sm="6">
              <div class="benefit-card">
                <v-icon :icon="benefit.icon" size="24" class="benefit-icon mb-4" />
                <h4 class="benefit-title mb-2">{{ benefit.title }}</h4>
                <p class="benefit-description">{{ benefit.description }}</p>
              </div>
            </v-col>
          </v-row>
        </v-col>
      </v-row>
    </v-container>
  </section>
</template>

<script setup lang="ts">
import { useAuth } from '@/composables/api/auth0/useAuth'

const { login } = useAuth()

const benefits = [
  {
    icon: 'mdi-currency-usd',
    title: 'Reduce Fuel Costs',
    description: 'Accurate MPG predictions help optimize routes and identify inefficiencies.',
  },
  {
    icon: 'mdi-shield-check',
    title: 'Prevent Breakdowns',
    description: 'Catch issues before they become expensive emergency repairs.',
  },
  {
    icon: 'mdi-clock-fast',
    title: 'Maximize Uptime',
    description: 'Keep more vehicles on the road during peak demand periods.',
  },
  {
    icon: 'mdi-cog-off',
    title: 'No Hardware Needed',
    description: 'Software-only solution with zero upfront infrastructure costs.',
  },
]
</script>

<style scoped>
.benefits-section {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  padding: 7rem 0;
}

.benefits-title {
  font-size: clamp(2.5rem, 5vw, 3.5rem);
  font-weight: 700;
  color: white;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.benefits-subtitle {
  font-size: 1.125rem;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.7;
}

.benefit-card {
  background: white;
  border-radius: 16px;
  padding: 2rem;
  height: 100%;
}

.benefit-icon {
  color: #0ea5e9;
}

.benefit-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #0f172a;
}

.benefit-description {
  font-size: 0.9rem;
  color: #64748b;
  line-height: 1.6;
}
</style>
