<template>
  <div>
    <BaseInput
      v-model="model"
      :label="label"
      :type="showPassword ? 'text' : 'password'"
      :prepend-inner-icon="prependInnerIcon"
      :append-inner-icon="showPassword ? 'mdi-eye-outline' : 'mdi-eye-off-outline'"
      :autocomplete="autocomplete"
      required
      v-bind="$attrs"
      @click:append-inner="showPassword = !showPassword"
    />
    <div v-if="showStrength && model" class="password-strength">
      <v-progress-linear :model-value="strength.score" :color="strength.color" height="4" rounded />
      <span class="text-caption" :class="`text-${strength.color}`">
        {{ strength.label }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    label?: string
    prependInnerIcon?: string
    autocomplete?: 'current-password' | 'new-password'
    showStrength?: boolean
  }>(),
  {
    label: 'Password',
    prependInnerIcon: 'mdi-lock-outline',
    autocomplete: 'current-password',
    showStrength: false,
  },
)

const model = defineModel<string>({ required: true })
const showPassword = ref(false)

const strength = computed(() => {
  if (!props.showStrength || !model.value) {
    return { score: 0, color: 'grey', label: '' }
  }

  const password = model.value
  let score = 0

  if (password.length >= 8) score += 25
  if (password.length >= 12) score += 15
  if (/[a-z]/.test(password)) score += 15
  if (/[A-Z]/.test(password)) score += 15
  if (/[0-9]/.test(password)) score += 15
  if (/[^a-zA-Z0-9]/.test(password)) score += 15

  if (score < 30) return { score, color: 'error', label: 'Weak' }
  if (score < 50) return { score, color: 'warning', label: 'Fair' }
  if (score < 75) return { score, color: 'yellow-darken-2', label: 'Good' }
  return { score: Math.min(score, 100), color: 'success', label: 'Strong' }
})
</script>

<style scoped>
.password-strength {
  margin-top: -16px;
  margin-bottom: 8px;
  padding: 0 12px;
}
</style>
