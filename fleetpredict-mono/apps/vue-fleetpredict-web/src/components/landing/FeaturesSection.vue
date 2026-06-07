<template>
  <section id="features" class="features-section">
    <v-container>
      <v-row justify="center" class="mb-20">
        <v-col cols="12" md="8" lg="6" class="text-center">
          <h2 class="section-title mb-6">
            Everything You Need to Succeed
          </h2>
          <p class="section-subtitle">
            Powerful tools designed to give you complete control over your fleet's performance.
          </p>
        </v-col>
      </v-row>
      <v-row>
        <v-col v-for="feature in features" :key="feature.title" cols="12" md="6">
          <div class="feature-card">
            <v-icon :icon="feature.icon" size="28" class="feature-icon mb-5" />
            <h3 class="feature-title mb-3">{{ feature.title }}</h3>
            <p class="feature-description">{{ feature.description }}</p>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </section>
</template>

<script setup lang="ts">
const features = [
  {
    icon: 'mdi-speedometer',
    title: 'Fuel Efficiency Prediction',
    description:
      'AI-powered MPG forecasts based on mileage trends, vehicle age, and driver behaviour patterns.',
  },
  {
    icon: 'mdi-shield-check',
    title: 'Predictive Maintenance',
    description:
      'Risk scoring with early detection alerts for vehicles likely to need service soon.',
  },
  {
    icon: 'mdi-calendar-check',
    title: 'Smart Scheduling',
    description:
      'Optimal maintenance windows that align with low-demand periods to minimize disruption.',
  },
  {
    icon: 'mdi-chart-areaspline',
    title: 'Real-Time Dashboard',
    description:
      'Fleet-wide and vehicle-level insights with visual indicators for rapid decision making.',
  },
]
</script>

<style scoped>
.features-section {
  background: white;
  padding: 7rem 0;
}

.section-title {
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.1;
  color: #0F172A;
}

.section-subtitle {
  font-size: 1.125rem;
  color: #64748B;
  line-height: 1.6;
}

.feature-card {
  padding: 3rem;
  height: 100%;
  border: 1px solid rgba(0, 0, 0, 0.04);
  border-radius: 16px;
  transition: border-color 0.2s ease;
}

.feature-card:hover {
  border-color: rgba(14, 165, 233, 0.3);
}

.feature-icon {
  color: #0EA5E9;
}

.feature-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #0F172A;
}

.feature-description {
  font-size: 0.95rem;
  color: #64748B;
  line-height: 1.7;
}
</style>
