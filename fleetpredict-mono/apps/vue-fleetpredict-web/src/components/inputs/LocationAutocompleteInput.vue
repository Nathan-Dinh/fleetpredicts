<template>
  <v-autocomplete
    v-model="selectedFeature"
    v-model:search="searchQuery"
    :items="suggestions"
    item-title="place_name"
    return-object
    :label="label"
    :loading="isSearching"
    :rules="rules"
    variant="outlined"
    density="compact"
    no-filter
    clearable
    prepend-inner-icon="mdi-map-marker"
    :placeholder="placeholder"
    v-bind="$attrs"
    @update:model-value="onSelect"
    @click:clear="onClear"
  />
</template>

<script setup lang="ts">
import type { MapboxFeature, LocationSelection } from '@/types/mapbox'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    label: string
    searchFn: (query: string) => Promise<MapboxFeature[]>
    rules?: ((v: string) => true | string)[]
    placeholder?: string
  }>(),
  {
    placeholder: 'Search for a location...',
  },
)

const emit = defineEmits<{
  'location-selected': [LocationSelection]
  clear: []
}>()

const model = defineModel<string>({ default: '' })

const selectedFeature = ref<MapboxFeature | null>(null)
const searchQuery = ref('')
const suggestions = ref<MapboxFeature[]>([])
const isSearching = ref(false)

// Sync external model changes to internal state (supports prefill)
watch(model, (newValue) => {
  if (newValue && newValue !== selectedFeature.value?.place_name) {
    selectedFeature.value = { id: '', place_name: newValue, center: [0, 0], text: newValue } as MapboxFeature
  } else if (!newValue && selectedFeature.value) {
    selectedFeature.value = null
  }
})

let debounceTimer: ReturnType<typeof setTimeout> | null = null

watch(searchQuery, (query) => {
  if (debounceTimer) clearTimeout(debounceTimer)

  if (!query || query.length < 3) {
    suggestions.value = []
    return
  }

  debounceTimer = setTimeout(async () => {
    isSearching.value = true
    suggestions.value = await props.searchFn(query)
    isSearching.value = false
  }, 300)
})

function onSelect(feature: MapboxFeature | null) {
  if (!feature) return

  model.value = feature.place_name
  emit('location-selected', {
    placeName: feature.place_name,
    coordinates: feature.center,
  })
}

function onClear() {
  model.value = ''
  selectedFeature.value = null
  suggestions.value = []
  emit('clear')
}
</script>
