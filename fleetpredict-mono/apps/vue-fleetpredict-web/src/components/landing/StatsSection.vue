<template>
  <section class="stats-section">
    <v-container>
      <v-row justify="center">
        <v-col
          v-for="stat in stats"
          :key="stat.label"
          cols="6"
          md="3"
          class="text-center"
        >
          <div class="stat-card">
            <p class="stat-value">{{ stat.value }}</p>
            <p class="stat-label">{{ stat.label }}</p>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </section>
</template>

<script setup lang="ts">
const stats = [
  { value: '30%', label: 'Fuel Cost Reduction' },
  { value: '45%', label: 'Less Downtime' },
  { value: '2x', label: 'Faster Decisions' },
  { value: '99%', label: 'Prediction Accuracy' },
]
</script>

<style scoped>
.stats-section {
  background: #0F172A;
  padding: 7rem 0;
}

.stat-card {
  padding: 2rem 1rem;
}

.stat-value {
  font-size: 3.5rem;
  font-weight: 700;
  color: #0EA5E9;
  line-height: 1;
  margin-bottom: 0.75rem;
  letter-spacing: -0.02em;
}

.stat-label {
  font-size: 0.9rem;
  color: #94A3B8;
  font-weight: 500;
}
</style>
