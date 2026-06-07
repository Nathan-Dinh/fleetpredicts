<template>
  <v-text-field
    v-model="model"
    :label="label"
    :type="type"
    :prepend-inner-icon="prependInnerIcon"
    :append-inner-icon="appendInnerIcon"
    :required="required"
    :autocomplete="autocomplete"
    variant="outlined"
    density="comfortable"
    rounded="lg"
    v-bind="$attrs"
    @click:append-inner="$emit('click:append-inner')"
  />
</template>

<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})

withDefaults(
  defineProps<{
    label: string
    type?: string
    prependInnerIcon?: string
    appendInnerIcon?: string
    required?: boolean
    autocomplete?: string
  }>(),
  {
    type: 'text',
    required: false,
  }
)

defineEmits<{
  'click:append-inner': []
}>()

const model = defineModel<string>({ required: true })
</script>
