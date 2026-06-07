<template>
  <section id="for-teams" class="target-users-section">
    <v-container>
      <v-row justify="center" class="mb-20">
        <v-col cols="12" md="8" lg="6" class="text-center">
          <h2 class="section-title mb-6">
            Built For Your Team
          </h2>
          <p class="section-subtitle">
            Whether you manage 5 vehicles or 500, FleetPredict scales with you.
          </p>
        </v-col>
      </v-row>
      <v-row justify="center">
        <v-col v-for="user in targetUsers" :key="user.title" cols="12" md="4">
          <div class="user-card">
            <v-icon :icon="user.icon" size="36" class="user-icon mb-6" />
            <h3 class="user-title mb-3">{{ user.title }}</h3>
            <p class="user-description mb-6">{{ user.description }}</p>
            <div class="user-features">
              <div v-for="feat in user.features" :key="feat" class="user-feature">
                <v-icon icon="mdi-check" size="16" class="feature-check mr-2" />
                <span>{{ feat }}</span>
              </div>
            </div>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </section>
</template>

<script setup lang="ts">
const targetUsers = [
  {
    icon: 'mdi-account-tie',
    title: 'Fleet Managers',
    description: 'Optimize vehicle utilization and make data-driven operational decisions.',
    features: ['Vehicle tracking', 'Performance reports', 'Cost analysis'],
  },
  {
    icon: 'mdi-store',
    title: 'Small Business Owners',
    description: 'Enterprise-grade analytics without the enterprise price tag.',
    features: ['Easy setup', 'Affordable pricing', 'Quick ROI'],
  },
  {
    icon: 'mdi-chart-line',
    title: 'Operations Analysts',
    description: 'Deep insights for performance reporting and compliance tracking.',
    features: ['Custom reports', 'Data export', 'API access'],
  },
]
</script>

<style scoped>
.target-users-section {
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

.user-card {
  text-align: center;
  padding: 3rem 2rem;
  height: 100%;
  border: 1px solid rgba(0, 0, 0, 0.04);
  border-radius: 16px;
  transition: border-color 0.2s ease;
  background: white;
}

.user-card:hover {
  border-color: rgba(14, 165, 233, 0.3);
}

.user-icon {
  color: #0EA5E9;
}

.user-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #0F172A;
}

.user-description {
  font-size: 0.95rem;
  color: #64748B;
  line-height: 1.6;
}

.user-features {
  text-align: left;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(0, 0, 0, 0.04);
}

.user-feature {
  display: flex;
  align-items: center;
  padding: 0.5rem 0;
  font-size: 0.9rem;
  color: #0F172A;
}

.feature-check {
  color: #0EA5E9;
}
</style>
