<template>
  <div>
    <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">Please confirm your trip details before submitting.</p>

    <v-card variant="outlined" class="mb-4">
      <v-list density="compact" class="pa-0">
        <v-list-item>
          <template #prepend>
            <v-icon icon="mdi-map-marker-path" color="primary" size="20" class="mr-3" />
          </template>
          <v-list-item-title class="text-sm font-semibold">Route</v-list-item-title>
          <v-list-item-subtitle>{{ form.start_location }} &rarr; {{ form.end_location }}</v-list-item-subtitle>
        </v-list-item>

        <v-divider />

        <v-list-item>
          <template #prepend>
            <v-icon icon="mdi-map-marker-distance" color="primary" size="20" class="mr-3" />
          </template>
          <v-list-item-title class="text-sm font-semibold">Distance</v-list-item-title>
          <v-list-item-subtitle>{{ distanceMiles }} miles</v-list-item-subtitle>
        </v-list-item>

        <template v-if="routeDurationSeconds != null">
          <v-divider />
          <v-list-item>
            <template #prepend>
              <v-icon icon="mdi-clock-outline" color="primary" size="20" class="mr-3" />
            </template>
            <v-list-item-title class="text-sm font-semibold">Est. Duration</v-list-item-title>
            <v-list-item-subtitle>{{ formatDuration(routeDurationSeconds) }}</v-list-item-subtitle>
          </v-list-item>
        </template>

        <template v-if="trafficScore != null">
          <v-divider />
          <v-list-item>
            <template #prepend>
              <v-icon icon="mdi-car-multiple" color="primary" size="20" class="mr-3" />
            </template>
            <v-list-item-title class="text-sm font-semibold">Traffic Score</v-list-item-title>
            <v-list-item-subtitle>
              <v-chip size="x-small" :color="getScoreColor(trafficScore)" variant="tonal">
                {{ trafficScore }} / 100
              </v-chip>
            </v-list-item-subtitle>
          </v-list-item>
        </template>

        <template v-if="weatherSummary">
          <v-divider />
          <v-list-item>
            <template #prepend>
              <v-icon icon="mdi-weather-partly-cloudy" color="primary" size="20" class="mr-3" />
            </template>
            <v-list-item-title class="text-sm font-semibold">Weather</v-list-item-title>
            <v-list-item-subtitle>{{ weatherSummary }}</v-list-item-subtitle>
          </v-list-item>
        </template>

        <template v-if="fuelCostEstimate != null">
          <v-divider />
          <v-list-item>
            <template #prepend>
              <v-icon icon="mdi-gas-station" color="orange" size="20" class="mr-3" />
            </template>
            <v-list-item-title class="text-sm font-semibold">Est. Fuel Cost</v-list-item-title>
            <v-list-item-subtitle class="font-bold text-orange-600 dark:text-orange-400">
              ${{ fuelCostEstimate.toFixed(2) }}
            </v-list-item-subtitle>
          </v-list-item>
        </template>

        <v-divider />

        <v-list-item>
          <template #prepend>
            <v-icon icon="mdi-calendar" color="primary" size="20" class="mr-3" />
          </template>
          <v-list-item-title class="text-sm font-semibold">Date</v-list-item-title>
          <v-list-item-subtitle>{{ formatDate(form.date) }}</v-list-item-subtitle>
        </v-list-item>

        <v-divider />

        <v-list-item>
          <template #prepend>
            <v-icon icon="mdi-text" color="primary" size="20" class="mr-3" />
          </template>
          <v-list-item-title class="text-sm font-semibold">Purpose</v-list-item-title>
          <v-list-item-subtitle>{{ form.purpose }}</v-list-item-subtitle>
        </v-list-item>

        <template v-if="vehicleName">
          <v-divider />
          <v-list-item>
            <template #prepend>
              <v-icon icon="mdi-car" color="primary" size="20" class="mr-3" />
            </template>
            <v-list-item-title class="text-sm font-semibold">Vehicle</v-list-item-title>
            <v-list-item-subtitle>{{ vehicleName }}</v-list-item-subtitle>
          </v-list-item>
        </template>

        <template v-if="driverName">
          <v-divider />
          <v-list-item>
            <template #prepend>
              <v-icon icon="mdi-account-tie" color="primary" size="20" class="mr-3" />
            </template>
            <v-list-item-title class="text-sm font-semibold">Driver</v-list-item-title>
            <v-list-item-subtitle>{{ driverName }}</v-list-item-subtitle>
          </v-list-item>
        </template>

        <template v-if="form.notes">
          <v-divider />
          <v-list-item>
            <template #prepend>
              <v-icon icon="mdi-note-text" color="primary" size="20" class="mr-3" />
            </template>
            <v-list-item-title class="text-sm font-semibold">Notes</v-list-item-title>
            <v-list-item-subtitle>{{ form.notes }}</v-list-item-subtitle>
          </v-list-item>
        </template>

        <v-divider />

        <v-list-item>
          <template #prepend>
            <v-icon icon="mdi-cash" color="success" size="20" class="mr-3" />
          </template>
          <v-list-item-title class="text-sm font-semibold">Estimated Reimbursement</v-list-item-title>
          <v-list-item-subtitle class="font-bold text-emerald-600 dark:text-emerald-400">{{
            estimatedReimbursement
          }}</v-list-item-subtitle>
        </v-list-item>
      </v-list>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import type { TripFormData } from '@/types/trip'

const props = defineProps<{
  form: TripFormData
  distanceMiles: number
  vehicleName: string | null
  driverName: string | null
  estimatedReimbursement: string
  routeDurationSeconds: number | null
  trafficScore: number | null
  weatherConditions: object[] | null
  fuelCostEstimate: number | null
}>()

import { formatLocalDate as formatDate } from '@/utils/dateFormatters'

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.round((seconds % 3600) / 60)
  if (hours > 0) return `${hours} hr ${minutes} min`
  return `${minutes} min`
}

function getScoreColor(score: number): string {
  if (score >= 70) return 'success'
  if (score >= 40) return 'warning'
  return 'error'
}

const weatherSummary = computed(() => {
  if (!props.weatherConditions || props.weatherConditions.length === 0) return null
  const mid = props.weatherConditions[Math.floor(props.weatherConditions.length / 2)] as { weather?: string; temp_fahrenheit?: number } | undefined
  if (!mid?.weather) return null
  return `${mid.weather}, ${Math.round(mid.temp_fahrenheit ?? 0)}°F`
})
</script>
