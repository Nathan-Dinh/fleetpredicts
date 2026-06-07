<template>
  <section id="pricing" class="pricing-section">
    <v-container>
      <v-row justify="center" class="mb-20">
        <v-col cols="12" md="8" lg="6" class="text-center">
          <h2 class="section-title mb-6">Simple, Transparent Pricing</h2>
          <p class="section-subtitle">Start free. Scale as you grow. No hidden fees.</p>
        </v-col>
      </v-row>
      <v-row justify="center">
        <v-col cols="12" md="10" lg="8">
          <div class="pricing-card">
            <v-row align="center">
              <v-col cols="12" md="6" class="pricing-left">
                <h3 class="plan-name mb-4">Pro Plan</h3>
                <div class="pricing-amount mb-4">
                  <span class="price">$49</span>
                  <span class="period">/month per vehicle</span>
                </div>
                <p class="plan-description mb-6">Everything you need to optimize your fleet operations.</p>
                <v-btn color="primary" size="large" rounded="pill" block @click="login">
                  Start 14-Day Free Trial
                </v-btn>
                <p class="no-card-note mt-3 text-center">No credit card required</p>
              </v-col>
              <v-col cols="12" md="6">
                <div class="pricing-features">
                  <div v-for="feat in pricingFeatures" :key="feat" class="pricing-feature">
                    <v-icon icon="mdi-check" size="18" class="feature-check mr-3" />
                    <span>{{ feat }}</span>
                  </div>
                </div>
              </v-col>
            </v-row>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </section>
</template>

<script setup lang="ts">
import { useAuth } from '@/composables/api/auth0/useAuth'

const { login } = useAuth()

const pricingFeatures = [
  'Unlimited vehicles',
  'Fuel efficiency predictions',
  'Predictive maintenance alerts',
  'Real-time dashboard',
  'Custom reports',
  'API access',
  'Priority support',
  'Team collaboration',
]
</script>

<style scoped>
.pricing-section {
  background: white;
  padding: 7rem 0;
}

.section-title {
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.1;
  color: #0f172a;
}

.section-subtitle {
  font-size: 1.125rem;
  color: #64748b;
  line-height: 1.6;
}

.pricing-card {
  background: #f1f5f9;
  border-radius: 16px;
  padding: 3.5rem;
  border: 1px solid rgba(0, 0, 0, 0.04);
}

.pricing-left {
  padding-right: 3rem;
  border-right: 1px solid rgba(0, 0, 0, 0.06);
}

@media (max-width: 960px) {
  .pricing-left {
    padding-right: 0;
    border-right: none;
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);
    padding-bottom: 2.5rem;
    margin-bottom: 2.5rem;
  }
}

.plan-name {
  font-size: 1.5rem;
  font-weight: 600;
  color: #0f172a;
}

.pricing-amount {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.price {
  font-size: 3.5rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.02em;
}

.period {
  color: #64748b;
  font-size: 0.9rem;
}

.plan-description {
  font-size: 0.95rem;
  color: #64748b;
  line-height: 1.6;
}

.no-card-note {
  font-size: 0.8rem;
  color: #64748b;
}

.pricing-features {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.pricing-feature {
  display: flex;
  align-items: center;
  font-size: 0.95rem;
  color: #0f172a;
}

.feature-check {
  color: #0ea5e9;
}
</style>
