<template>
  <v-text-field
    v-model="model"
    label="VIN (Vehicle Identification Number)"
    placeholder="e.g., 1HGBH41JXMN109186"
    variant="outlined"
    density="comfortable"
    :rules="[rules.required, rules.vinFormat]"
    :error-messages="errorMessages"
    :loading="loading"
    class="mb-2"
    counter="17"
    maxlength="17"
    v-bind="$attrs"
  />
</template>

<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})

defineProps<{
  errorMessages?: string
  loading?: boolean
}>()

const model = defineModel<string>({ default: '' })

const rules = {
  required: (v: string) => !!v || 'Required',
  vinFormat: (v: string) => {
    if (!v) return 'VIN is required'
    if (v.length !== 17) return 'VIN must be exactly 17 characters'
    if (!/^[A-HJ-NPR-Z0-9]{17}$/i.test(v)) return 'VIN contains invalid characters (I, O, Q not allowed)'
    return true
  },
}
</script>
