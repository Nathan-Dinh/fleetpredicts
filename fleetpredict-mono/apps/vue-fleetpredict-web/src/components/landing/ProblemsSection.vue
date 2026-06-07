<template>
  <section class="problems-section">
    <v-container>
      <v-row justify="center" class="mb-20">
        <v-col cols="12" md="8" lg="6" class="text-center">
          <h2 class="section-title mb-6">
            Fleet Management is Broken
          </h2>
          <p class="section-subtitle">
            Traditional approaches leave money on the table and vehicles on the roadside.
          </p>
        </v-col>
      </v-row>
      <v-row justify="center">
        <v-col v-for="problem in problems" :key="problem.title" cols="12" md="4">
          <div class="problem-card">
            <v-icon :icon="problem.icon" size="32" class="problem-icon mb-6" />
            <h3 class="problem-title mb-3">{{ problem.title }}</h3>
            <p class="problem-description">{{ problem.description }}</p>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </section>
</template>

<script setup lang="ts">
const problems = [
  {
    icon: 'mdi-gas-station',
    title: 'Inaccurate Fuel Expectations',
    description:
      'Fixed MPG assumptions ignore driving behaviour, vehicle age, and real-world usage patterns.',
  },
  {
    icon: 'mdi-wrench-clock',
    title: 'Reactive Maintenance',
    description:
      'Waiting for breakdowns means costly emergency repairs and unplanned vehicle downtime.',
  },
  {
    icon: 'mdi-database-off',
    title: 'Wasted Data Potential',
    description:
      'Valuable operational data sits unused instead of powering predictive insights.',
  },
]
</script>

<style scoped>
.problems-section {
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

.problem-card {
  padding: 3rem 2rem;
  text-align: center;
}

.problem-icon {
  color: #0EA5E9;
}

.problem-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #0F172A;
}

.problem-description {
  font-size: 0.95rem;
  color: #64748B;
  line-height: 1.7;
}
</style>
