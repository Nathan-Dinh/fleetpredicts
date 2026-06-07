<template>
  <div>
    <div>
      <div class="flex items-center justify-between mb-4">
        <p class="text-sm text-gray-500 dark:text-gray-400 m-0!">Enter route details below.</p>
        <v-btn
          variant="tonal"
          size="small"
          prepend-icon="mdi-auto-fix"
          class="text-none! shrink-0! ml-3!"
          rounded="sm"
          @click="$emit('prefill-demo')"
        >
          Prefill Demo
        </v-btn>
      </div>

      <div class="flex flex-col gap-6 mt-1 mb-6">
        <LocationAutocompleteInput
          v-model="startLocationModel"
          label="Start Location"
          :search-fn="props.searchFn"
          :rules="[rules.required]"
          @location-selected="$emit('start-selected', $event)"
          @clear="$emit('start-cleared')"
        />

        <LocationAutocompleteInput
          v-model="endLocationModel"
          label="End Location"
          :search-fn="props.searchFn"
          :rules="[rules.required]"
          @location-selected="$emit('end-selected', $event)"
          @clear="$emit('end-cleared')"
        />

        <v-text-field
          v-model="departureDateTimeModel"
          label="Departure Date & Time"
          type="datetime-local"
          variant="outlined"
          density="comfortable"
          :rules="[rules.required]"
        />

        <v-select
          v-model="vehicleIdModel"
          :items="props.vehicleOptions"
          item-title="name"
          item-value="id"
          label="Vehicle (optional — enables fuel cost estimate)"
          variant="outlined"
          density="comfortable"
          clearable
        />

        <DriverSelect v-model="driverIdModel" :members="props.members" />

        <v-btn
          v-if="canCalculate && !props.optimizing && routeAlternatives.length === 0"
          color="primary"
          variant="flat"
          class="text-none shadow-lg! shadow-blue-500/25!"
          prepend-icon="mdi-routes"
          @click="$emit('calculate-routes')"
        >
          Calculate Route
        </v-btn>

        <v-btn
          v-if="routeAlternatives.length > 0 && !props.optimizing"
          variant="tonal"
          class="text-none"
          prepend-icon="mdi-refresh"
          @click="$emit('calculate-routes')"
        >
          Recalculate Route
        </v-btn>

        <v-progress-linear v-if="props.optimizing" indeterminate color="primary" class="rounded" />
        <p v-if="props.optimizing" class="text-sm text-gray-500 dark:text-gray-400 text-center">
          Analyzing traffic, weather, and fuel costs...
        </p>

        <v-alert v-if="props.routeError" type="error" variant="tonal" density="compact">
          {{ props.routeError }}
        </v-alert>
      </div>

      <!-- Map -->
      <div class="w-full">
        <div ref="mapContainerRef" class="w-full h-80" />
      </div>

      <!-- Best Route Info -->
      <div v-if="bestRoute" class="mt-6 flex flex-col gap-3">
        <p class="text-sm font-semibold text-slate-700 dark:text-slate-200">Best route:</p>

        <div class="border border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md shadow-blue-500/20 rounded-lg p-4">
          <div class="flex items-center justify-between gap-4 flex-wrap">
            <div class="flex items-center gap-3">
              <span class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 bg-blue-500 text-white">
                <v-icon icon="mdi-check" size="16" />
              </span>
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-sm font-bold text-slate-900 dark:text-white">
                    {{ bestRoute.distance_miles }} mi
                  </span>
                  <span class="text-xs text-slate-400">|</span>
                  <span class="text-sm text-slate-600 dark:text-slate-300">
                    {{ formatDuration(bestRoute.duration_seconds) }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Composite score -->
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Score</span>
              <div class="w-20">
                <v-progress-linear
                  :model-value="bestRoute.composite_score"
                  :color="getScoreColor(bestRoute.composite_score)"
                  height="8"
                  rounded
                />
              </div>
              <span class="text-sm font-bold" :class="getScoreTextColor(bestRoute.composite_score)">
                {{ bestRoute.composite_score }}
              </span>
            </div>
          </div>

          <!-- Detail chips -->
          <div class="flex flex-wrap gap-2 mt-3">
            <v-chip
              size="small"
              :color="getScoreColor(bestRoute.traffic_score)"
              variant="tonal"
              prepend-icon="mdi-car-multiple"
            >
              Traffic: {{ bestRoute.traffic_score }}
            </v-chip>

            <v-chip
              v-if="bestRoute.weather_conditions.length > 0"
              size="small"
              variant="tonal"
              :color="getWeatherChipColor(bestRoute.weather_conditions)"
              :prepend-icon="getWeatherIcon(bestRoute.weather_conditions)"
            >
              {{ getWeatherSummary(bestRoute.weather_conditions) }}
            </v-chip>
            <v-chip v-else size="small" variant="tonal" color="grey" prepend-icon="mdi-weather-cloudy-alert">
              Weather N/A
            </v-chip>

            <v-chip
              size="small"
              variant="tonal"
              :color="bestRoute.fuel_cost_estimate != null ? 'orange' : 'grey'"
              prepend-icon="mdi-gas-station"
            >
              {{ bestRoute.fuel_cost_estimate != null ? `$${bestRoute.fuel_cost_estimate.toFixed(2)}` : 'N/A' }}
            </v-chip>
          </div>
        </div>
      </div>

      <!-- Skeletons while loading -->
      <div v-if="props.optimizing" class="mt-6 flex flex-col gap-3">
        <v-skeleton-loader type="card" class="rounded-lg" />
        <v-skeleton-loader type="card" class="rounded-lg" />
        <v-skeleton-loader type="card" class="rounded-lg" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MapboxFeature, LocationSelection } from '@/types/mapbox'
import type { RouteAlternative } from '@/types/routeOptimization'
import DriverSelect from '@/components/inputs/DriverSelect.vue'
import { getWeatherIcon, getWeatherSummary, getWeatherChipColor } from '@/utils/weatherFormatters'

const props = defineProps<{
  searchFn: (query: string) => Promise<MapboxFeature[]>
  routeAlternatives: RouteAlternative[]
  optimizing: boolean
  routeError: string | null
  vehicleOptions: { id: string; name: string }[]
  members: { id: string; first_name: string | null; last_name: string | null; email: string }[]
}>()

defineEmits<{
  'start-selected': [LocationSelection]
  'end-selected': [LocationSelection]
  'start-cleared': []
  'end-cleared': []
  'calculate-routes': []
  'prefill-demo': []
}>()

const startLocationModel = defineModel<string>('startLocation', { default: '' })
const endLocationModel = defineModel<string>('endLocation', { default: '' })
const departureDateTimeModel = defineModel<string>('departureDateTime', { default: '' })
const vehicleIdModel = defineModel<string | null>('vehicleId', { default: null })
const driverIdModel = defineModel<string | null>('driverId', { default: null })

const mapContainerRef = ref<HTMLElement | null>(null)

const canCalculate = computed(() => {
  return !!startLocationModel.value && !!endLocationModel.value && !!departureDateTimeModel.value
})

const bestRoute = computed(() => props.routeAlternatives[0] ?? null)

const rules = {
  required: (v: string) => !!v || 'Required',
}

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

function getScoreTextColor(score: number): string {
  if (score >= 70) return 'text-emerald-600 dark:text-emerald-400'
  if (score >= 40) return 'text-amber-600 dark:text-amber-400'
  return 'text-red-600 dark:text-red-400'
}

defineExpose({ mapContainerRef })
</script>
