<template>
  <div>
    <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">Please confirm the vehicle details before saving.</p>

    <v-card variant="outlined" class="mb-4">
      <v-list density="compact" class="pa-0">
        <v-list-item>
          <template #prepend>
            <v-icon icon="mdi-card-account-details" color="primary" size="20" class="mr-3" />
          </template>
          <v-list-item-title class="text-sm font-semibold">VIN</v-list-item-title>
          <v-list-item-subtitle class="font-mono">{{ form.vin }}</v-list-item-subtitle>
        </v-list-item>

        <v-divider />

        <v-list-item>
          <template #prepend>
            <v-icon icon="mdi-car" color="primary" size="20" class="mr-3" />
          </template>
          <v-list-item-title class="text-sm font-semibold">Vehicle</v-list-item-title>
          <v-list-item-subtitle
            >{{ form.name }} &mdash; {{ form.year }} {{ form.make }} {{ form.model }}</v-list-item-subtitle
          >
        </v-list-item>

        <v-divider />

        <v-list-item>
          <template #prepend>
            <v-icon icon="mdi-card-text" color="primary" size="20" class="mr-3" />
          </template>
          <v-list-item-title class="text-sm font-semibold">License Plate</v-list-item-title>
          <v-list-item-subtitle>{{ form.license_plate }}</v-list-item-subtitle>
        </v-list-item>

        <v-divider />

        <v-list-item>
          <template #prepend>
            <v-icon icon="mdi-speedometer" color="primary" size="20" class="mr-3" />
          </template>
          <v-list-item-title class="text-sm font-semibold">Mileage</v-list-item-title>
          <v-list-item-subtitle>{{ (form.current_mileage || 0).toLocaleString() }} mi</v-list-item-subtitle>
        </v-list-item>

        <v-divider />

        <v-list-item>
          <template #prepend>
            <v-icon icon="mdi-flag" color="primary" size="20" class="mr-3" />
          </template>
          <v-list-item-title class="text-sm font-semibold">Status</v-list-item-title>
          <v-list-item-subtitle>{{ formatStatus(form.status || 'available') }}</v-list-item-subtitle>
        </v-list-item>

        <template v-if="form.check_engine_lights?.length">
          <v-divider />
          <v-list-item>
            <template #prepend>
              <v-icon icon="mdi-engine" color="primary" size="20" class="mr-3" />
            </template>
            <v-list-item-title class="text-sm font-semibold">Check Engine Lights</v-list-item-title>
            <v-list-item-subtitle>
              <div class="flex flex-wrap gap-1 mt-1">
                <v-chip
                  v-for="(light, i) in form.check_engine_lights"
                  :key="i"
                  size="small"
                  :color="light.severity === 'red' ? 'red' : 'amber-darken-2'"
                  variant="tonal"
                >
                  {{ light.name }}
                </v-chip>
              </div>
            </v-list-item-subtitle>
          </v-list-item>
        </template>
      </v-list>
    </v-card>

    <div class="flex items-center justify-end gap-3 pt-4">
      <v-btn variant="tonal" class="text-none" :disabled="isSubmitting" @click="$emit('back')"> Back </v-btn>
      <v-btn
        color="primary"
        variant="flat"
        class="text-none shadow-lg! shadow-blue-500/25!"
        :loading="isSubmitting"
        @click="$emit('submit')"
      >
        Confirm &amp; Save
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { VehicleInput } from '@/types/vehicle'
import { formatStatus } from '@/utils/vehicleFormatters'

const props = defineProps<{
  form: VehicleInput
  isSubmitting: boolean
}>()

defineEmits<{
  back: []
  submit: []
}>()
</script>
