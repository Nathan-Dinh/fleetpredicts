<template>
  <section class="cta-section">
    <v-container>
      <v-row justify="center">
        <v-col cols="12" md="8" lg="6" class="text-center">
          <h2 class="cta-title mb-6">Ready to Transform<br />Your Fleet?</h2>
          <p class="cta-subtitle mb-10">
            Join hundreds of fleet managers who are already saving time and money with predictive analytics.
          </p>
          <v-btn color="white" size="x-large" rounded="pill" class="text-primary px-12" @click="login">
            Start Your Free Trial
            <v-icon end>mdi-arrow-right</v-icon>
          </v-btn>
          <div class="cta-features mt-10">
            <span>14-day free trial</span>
            <span>No credit card</span>
            <span>Cancel anytime</span>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </section>
</template>

<script setup lang="ts">
import { useAuth } from '@/composables/api/auth0/useAuth'

const { login } = useAuth()
</script>

<style scoped>
.cta-section {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  padding: 7rem 0;
}

.cta-title {
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 700;
  color: white;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.cta-subtitle {
  font-size: 1.125rem;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.7;
}

.cta-features {
  display: flex;
  justify-content: center;
  gap: 3rem;
  flex-wrap: wrap;
}

.cta-features span {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.875rem;
}
</style>
