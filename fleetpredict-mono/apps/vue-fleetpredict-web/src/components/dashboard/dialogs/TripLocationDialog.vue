<template>
  <v-dialog v-model="isOpen" max-width="700" persistent scrollable>
    <v-card>
      <v-card-title class="flex items-center justify-between pa-4!">
        <div class="flex items-center gap-2">
          <v-icon icon="mdi-map-marker-path" color="primary" />
          <span>Set Trip Location</span>
        </div>
        <v-btn icon="mdi-close" variant="text" size="small" @click="handleCancel" />
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-4!">
        <div class="flex flex-col gap-4 mb-4">
          <LocationAutocompleteInput
            v-model="startLocation"
            label="Start Location"
            :search-fn="searchLocations"
            :rules="[rules.required]"
            @location-selected="onStartSelected"
            @clear="onStartCleared"
          />

          <LocationAutocompleteInput
            v-model="endLocation"
            label="End Location"
            :search-fn="searchLocations"
            :rules="[rules.required]"
            @location-selected="onEndSelected"
            @clear="onEndCleared"
          />

          <v-progress-linear v-if="routeLoading" indeterminate color="primary" class="rounded" />

          <v-alert v-if="routeError" type="error" variant="tonal" density="compact">
            {{ routeError }}
          </v-alert>

          <div
            v-if="distanceMiles > 0"
            class="flex items-center gap-3 px-4 py-3 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-100 dark:border-blue-800/50"
          >
            <v-icon icon="mdi-map-marker-distance" size="22" color="blue" />
            <div>
              <span class="text-sm text-slate-600 dark:text-slate-300">Calculated distance:</span>
              <span class="ml-1 font-bold text-slate-900 dark:text-white">{{ distanceMiles }} miles</span>
            </div>
          </div>
        </div>

        <div ref="mapContainerRef" class="w-full h-72 rounded" />
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4! pt-3!">
        <v-spacer />
        <v-btn variant="text" class="text-none" @click="handleCancel">Cancel</v-btn>
        <v-btn color="primary" variant="flat" class="text-none" :disabled="!canConfirm" @click="handleConfirm">
          Confirm
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import LocationAutocompleteInput from '@/components/inputs/LocationAutocompleteInput.vue'
import { useMapbox } from '@/composables/infrastructure/useMapbox'
import { useMapboxStore } from '@/stores/mapbox'
import { storeToRefs } from 'pinia'
import type { LocationSelection } from '@/types/mapbox'

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  confirm: [payload: { startLocation: string; endLocation: string; distanceMiles: number }]
}>()

const isOpen = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const { initMap, searchLocations, setStartLocation, setEndLocation, clearStartLocation, clearEndLocation, cleanup } =
  useMapbox()
const mapboxStore = useMapboxStore()
const { distanceMiles, routeLoading, routeError } = storeToRefs(mapboxStore)

const mapContainerRef = ref<HTMLElement | null>(null)
const startLocation = ref('')
const endLocation = ref('')

const canConfirm = computed(() => !!startLocation.value && !!endLocation.value && distanceMiles.value > 0)

const rules = { required: (v: string) => !!v || 'Required' }

watch(isOpen, async (open) => {
  if (open) {
    startLocation.value = ''
    endLocation.value = ''
    mapboxStore.startCoords = null
    mapboxStore.endCoords = null
    mapboxStore.distanceMiles = 0
    mapboxStore.routeError = null
    await nextTick()
    if (mapContainerRef.value) initMap(mapContainerRef.value)
  }
})

function onStartSelected(selection: LocationSelection) {
  setStartLocation(selection.coordinates)
}

function onStartCleared() {
  clearStartLocation()
}

function onEndSelected(selection: LocationSelection) {
  setEndLocation(selection.coordinates)
}

function onEndCleared() {
  clearEndLocation()
}

function handleCancel() {
  cleanup()
  isOpen.value = false
}

function handleConfirm() {
  emit('confirm', {
    startLocation: startLocation.value,
    endLocation: endLocation.value,
    distanceMiles: distanceMiles.value,
  })
  cleanup()
  isOpen.value = false
}
</script>
