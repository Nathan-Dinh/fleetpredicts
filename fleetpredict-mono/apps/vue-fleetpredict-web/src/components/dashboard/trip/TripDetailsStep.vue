<template>
  <div>
    <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">Provide details about your trip.</p>

    <v-form ref="formRef" v-model="isValid" class="max-w-xl">
      <div class="flex flex-col gap-4">
        <v-text-field
          v-model="dateModel"
          label="Date"
          type="date"
          :max="today"
          variant="outlined"
          density="comfortable"
          :rules="[rules.required, rules.notFuture]"
        />

        <v-text-field
          v-model="purposeModel"
          label="Purpose"
          placeholder="e.g., Client meeting, Office visit"
          variant="outlined"
          density="comfortable"
          :rules="[rules.required]"
        />

        <v-textarea
          v-model="notesModel"
          label="Notes (optional)"
          variant="outlined"
          density="comfortable"
          rows="3"
        />
      </div>
    </v-form>
  </div>
</template>

<script setup lang="ts">
const dateModel = defineModel<string>('date', { default: '' })
const purposeModel = defineModel<string>('purpose', { default: '' })
const notesModel = defineModel<string>('notes', { default: '' })
const isValid = defineModel<boolean>('valid', { default: false })

const formRef = ref()

const today = new Date().toISOString().split('T')[0] as string

const rules = {
  required: (v: string | number) => !!v || v === 0 || 'Required',
  notFuture: (v: string) => !v || v <= today || 'Date cannot be in the future',
}

async function validate(): Promise<boolean> {
  const { valid } = await formRef.value?.validate()
  return valid
}

function resetValidation() {
  formRef.value?.resetValidation()
}

defineExpose({ validate, resetValidation })
</script>
