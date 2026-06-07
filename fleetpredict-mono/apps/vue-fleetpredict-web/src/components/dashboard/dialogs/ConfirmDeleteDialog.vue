<template>
  <v-dialog v-model="isOpen" max-width="400" persistent scrollable>
    <v-card>
      <v-card-title class="d-flex align-center">
        <v-icon icon="mdi-alert-circle" class="mr-2" color="error" />
        Confirm Delete
      </v-card-title>

      <v-card-text>
        {{ message }}
      </v-card-text>

      <v-card-actions class="pa-4 pt-0">
        <v-spacer />
        <v-btn variant="text" class="text-none" :disabled="isLoading" @click="handleCancel"> Cancel </v-btn>
        <v-btn color="error" variant="flat" class="text-none" :loading="isLoading" @click="handleConfirm">
          Delete
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: boolean
    message?: string
  }>(),
  {
    message: 'Are you sure you want to delete this item? This action cannot be undone.',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  confirm: []
  cancel: []
}>()

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const isLoading = ref(false)

function handleCancel() {
  isOpen.value = false
  emit('cancel')
}

function handleConfirm() {
  emit('confirm')
}

function setLoading(value: boolean) {
  isLoading.value = value
}

function close() {
  isLoading.value = false
  isOpen.value = false
}

defineExpose({ setLoading, close })
</script>
