<template>
  <section id="how-it-works" class="how-it-works-section">
    <v-container>
      <v-row justify="center" class="mb-20">
        <v-col cols="12" md="8" lg="6" class="text-center">
          <h2 class="section-title mb-6">
            Simple Setup, Powerful Results
          </h2>
          <p class="section-subtitle">
            Get started in minutes and see value from day one.
          </p>
        </v-col>
      </v-row>
      <v-row justify="center" align="stretch">
        <v-col v-for="(step, index) in steps" :key="step.title" cols="12" md="4">
          <div class="step-card">
            <span class="step-number">{{ index + 1 }}</span>
            <v-icon :icon="step.icon" size="36" class="step-icon mb-6" />
            <h3 class="step-title mb-3">{{ step.title }}</h3>
            <p class="step-description">{{ step.description }}</p>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </section>
</template>

<script setup lang="ts">
const steps = [
  {
    icon: 'mdi-cloud-upload-outline',
    title: 'Connect Your Data',
    description: 'Import your existing fleet data or connect to your management system.',
  },
  {
    icon: 'mdi-brain',
    title: 'AI Analysis',
    description: 'Our models analyze patterns and generate predictions automatically.',
  },
  {
    icon: 'mdi-chart-line',
    title: 'Take Action',
    description: 'Get actionable insights and recommendations to optimize your fleet.',
  },
]
</script>

<style scoped>
.how-it-works-section {
  background: #F8FAFC;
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

.step-card {
  padding: 3rem 2rem;
  text-align: center;
  height: 100%;
}

.step-number {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 600;
  color: #0EA5E9;
  margin-bottom: 1.5rem;
  letter-spacing: 0.1em;
}

.step-number::before {
  content: 'STEP ';
}

.step-icon {
  color: #0EA5E9;
}

.step-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #0F172A;
}

.step-description {
  font-size: 0.95rem;
  color: #64748B;
  line-height: 1.7;
}
</style>
