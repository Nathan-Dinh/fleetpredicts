<template>
  <div class="min-h-0 flex flex-col p-4! max-sm:p-2 overflow-y-auto">
    <!-- Back nav -->
    <div class="flex justify-end align-middle">
      <v-btn
        variant="text"
        prepend-icon="mdi-arrow-left"
        class="text-none text-slate-600 dark:text-slate-300 mb-2!"
        @click="router.push({ name: 'dashboard-vehicles-fleet' })"
      >
        Back to Fleet
      </v-btn>
    </div>

    <!-- Loading skeleton -->
    <template v-if="isLoading">
      <div class="flex flex-col gap-4">
        <v-skeleton-loader type="card" class="rounded-sm" />
        <v-skeleton-loader type="card" class="rounded-sm" />
      </div>
    </template>

    <!-- Vehicle not found -->
    <template v-else-if="!vehicle">
      <div class="flex-1 flex flex-col items-center justify-center text-center py-20">
        <div class="w-24 h-24 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-6">
          <v-icon icon="mdi-car-off" size="48" color="grey-lighten-1" />
        </div>
        <p class="text-xl font-bold text-slate-700 dark:text-slate-200 mb-2">Vehicle not found</p>
        <p class="text-sm text-slate-500 dark:text-slate-400 mb-6">
          The vehicle you're looking for doesn't exist or may have been removed.
        </p>
        <v-btn
          color="primary"
          prepend-icon="mdi-arrow-left"
          class="text-none"
          rounded="sm"
          @click="router.push({ name: 'dashboard-vehicles-fleet' })"
        >
          Back to Fleet
        </v-btn>
      </div>
    </template>

    <!-- Vehicle detail content -->
    <template v-else>
      <!-- Header card -->
      <div
        class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 p-6! mb-4 shrink-0 transition-colors duration-300"
      >
        <div class="flex items-start justify-between gap-4 max-sm:flex-col">
          <div class="flex items-center gap-4">
            <div
              class="w-16 h-16 rounded-sm flex items-center justify-center text-white font-bold text-2xl shadow-lg shrink-0"
              :class="getVehicleAvatarClass(vehicle.status)"
            >
              {{ vehicle.name.charAt(0) }}
            </div>
            <div>
              <h1 class="text-2xl max-sm:text-xl font-black text-slate-900 dark:text-white leading-tight">
                {{ vehicle.name }}
              </h1>
              <p class="text-xs text-slate-400 dark:text-slate-500 mt-1">Added {{ formatDate(vehicle.created_at) }}</p>
            </div>
          </div>
          <v-chip :color="statusColor(vehicle.status)" size="default" variant="flat" class="font-semibold shrink-0">
            <v-icon :icon="statusIcon(vehicle.status)" size="16" class="mr-1" />
            {{ formatStatus(vehicle.status) }}
          </v-chip>
        </div>

        <!-- Vehicle details strip -->
        <div class="flex flex-wrap gap-x-6 gap-y-3 mt-4! pt-4! border-t border-slate-200/70 dark:border-slate-700/70">
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Make</p>
            <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">{{ vehicle.make }}</p>
          </div>
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Model</p>
            <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">{{ vehicle.model }}</p>
          </div>
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Year</p>
            <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">{{ vehicle.year }}</p>
          </div>
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">
              License Plate
            </p>
            <div class="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-sm">
              <v-icon icon="mdi-card-text" size="14" color="grey" />
              <span class="font-mono text-sm font-semibold text-slate-700 dark:text-slate-200">{{
                vehicle.license_plate
              }}</span>
            </div>
          </div>
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">VIN</p>
            <span
              v-if="vehicle.vin"
              class="font-mono text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-700/50 px-2 py-1 rounded"
              >{{ vehicle.vin }}</span
            >
            <span v-else class="text-sm text-slate-400 dark:text-slate-500">Not provided</span>
          </div>
          <div>
            <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Mileage</p>
            <div class="flex items-center gap-1.5">
              <v-icon icon="mdi-speedometer" size="18" color="blue-grey" />
              <span class="text-sm font-black text-slate-900 dark:text-white">{{
                vehicle.current_mileage.toLocaleString()
              }}</span>
              <span class="text-xs text-slate-400 dark:text-slate-500">mi</span>
            </div>
          </div>
        </div>

        <!-- Action buttons -->
        <div
          class="flex items-center gap-2 mt-5! pt-5! border-t border-slate-200/70 dark:border-slate-700/70 flex-wrap"
        >
          <v-menu>
            <template #activator="{ props: menuProps }">
              <v-btn
                variant="tonal"
                prepend-icon="mdi-swap-horizontal"
                append-icon="mdi-chevron-down"
                class="text-none"
                rounded="sm"
                v-bind="menuProps"
              >
                Change Status
              </v-btn>
            </template>
            <v-list density="compact" class="rounded-sm">
              <v-list-item
                v-for="status in STATUS_OPTIONS"
                :key="status.value"
                :disabled="vehicle.status === status.value"
                @click="handleStatusChange(vehicle.id, status.value)"
              >
                <template #prepend>
                  <v-icon :icon="statusIcon(status.value)" :color="statusColor(status.value)" size="18" />
                </template>
                <v-list-item-title>{{ status.title }}</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
          <v-btn
            variant="tonal"
            prepend-icon="mdi-pencil"
            class="text-none"
            rounded="sm"
            @click="openEditDialog(vehicle)"
          >
            Edit Vehicle
          </v-btn>
          <v-btn
            variant="tonal"
            color="error"
            prepend-icon="mdi-delete"
            class="text-none"
            rounded="sm"
            @click="openDeleteDialog(vehicle)"
          >
            Delete
          </v-btn>
        </div>
      </div>

      <!-- ML Prediction Card -->
      <div
        class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 p-6! mb-4 shrink-0 transition-colors duration-300"
      >
        <div class="flex items-center justify-between gap-3 mb-4">
          <div class="flex items-center gap-3">
            <div
              class="w-9 h-9 rounded-sm bg-linear-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-md shadow-indigo-500/30"
            >
              <v-icon icon="mdi-brain" size="20" color="white" />
            </div>
            <div>
              <h2 class="text-sm font-bold text-slate-900 dark:text-white">ML Maintenance Prediction</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400">XGBoost model analysis</p>
            </div>
          </div>

          <v-btn
            v-if="predictionState === 'complete' || predictionState === 'failed'"
            variant="tonal"
            color="indigo"
            prepend-icon="mdi-refresh"
            size="small"
            class="text-none"
            rounded="sm"
            :loading="recalculating"
            @click="handleRecalculate"
          >
            Recalculate
          </v-btn>
        </div>

        <!-- Skeleton: initial page load, before we know if a prediction exists -->
        <div v-if="predictionState === 'skeleton'">
          <v-skeleton-loader type="list-item-three-line" class="rounded-sm" />
        </div>

        <!-- Pending: prediction row exists with status='pending', waiting on ML -->
        <div v-else-if="predictionState === 'pending'" class="flex items-center gap-3 py-4">
          <v-progress-circular indeterminate size="24" width="2" color="indigo" />
          <span class="text-sm text-slate-500 dark:text-slate-400">Analyzing vehicle condition...</span>
        </div>

        <!-- Empty: no prediction row exists yet (legacy vehicle) -->
        <div v-else-if="predictionState === 'empty'" class="flex flex-col items-start gap-3 py-4">
          <div class="flex items-center gap-3">
            <v-icon icon="mdi-chart-line-variant" size="24" color="grey" />
            <span class="text-sm text-slate-500 dark:text-slate-400">No prediction yet for this vehicle.</span>
          </div>
          <v-btn
            variant="flat"
            color="indigo"
            prepend-icon="mdi-play"
            size="small"
            class="text-none"
            rounded="sm"
            :loading="recalculating"
            @click="handleRecalculate"
          >
            Generate Prediction
          </v-btn>
        </div>

        <!-- Failed: prediction row has status='failed' — surface error + retry -->
        <div v-else-if="predictionState === 'failed'" class="flex items-start gap-3 py-4">
          <v-icon icon="mdi-alert-circle-outline" size="24" color="error" class="mt-0.5" />
          <div class="flex flex-col gap-1">
            <span class="text-sm font-semibold text-slate-700 dark:text-slate-200">Prediction failed</span>
            <span class="text-xs text-slate-500 dark:text-slate-400">
              {{ prediction?.error_message ?? 'The model was unable to score this vehicle.' }}
            </span>
          </div>
        </div>

        <!-- Complete: show the score + feature breakdown -->
        <div
          v-else-if="predictionState === 'complete' && prediction"
          class="flex flex-col gap-4"
        >
          <!-- Tier badge + probability -->
          <div class="flex items-center gap-4 flex-wrap">
            <v-chip :color="tierColor(prediction.tier!)" size="large" variant="flat" class="font-bold text-base px-4!">
              <v-icon :icon="tierIcon(prediction.tier!)" size="20" class="mr-2" />
              {{ prediction.tier }}
            </v-chip>
            <div>
              <p class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Maintenance Probability
              </p>
              <p class="text-2xl font-black" :class="tierTextColor(prediction.tier!)">
                {{ (prediction.probability! * 100).toFixed(1) }}%
              </p>
            </div>
          </div>

          <!-- Feature breakdown -->
          <div
            v-if="prediction.features_encoded"
            class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-700/70"
          >
            <div v-for="(value, key) in prediction.features_encoded" :key="key">
              <p class="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-0.5">
                {{ formatFeatureLabel(key as string) }}
              </p>
              <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {{ formatFeatureValue(key as string, value) }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <v-tabs v-model="activeTab" color="primary" class="mb-2 shrink-0">
        <v-tab value="safety" prepend-icon="mdi-shield-check">Safety Check</v-tab>
        <v-tab value="maintenance" prepend-icon="mdi-wrench-clock">Maintenance Logs</v-tab>
        <v-tab value="inspections" prepend-icon="mdi-clipboard-check">Inspection Logs</v-tab>
      </v-tabs>

      <v-window v-model="activeTab">
        <!-- Safety Check Tab -->
        <v-window-item value="safety">
          <div
            class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 transition-colors duration-300 mt-2"
          >
            <div
              class="flex items-center justify-between gap-4 p-5! border-b border-slate-200/50 dark:border-slate-700/50"
            >
              <div class="flex items-center gap-3">
                <div
                  class="w-9 h-9 rounded-sm bg-linear-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md shadow-green-500/30"
                >
                  <v-icon icon="mdi-shield-check" size="20" color="white" />
                </div>
                <div>
                  <h2 class="text-sm font-bold text-slate-900 dark:text-white">Safety Checks</h2>
                  <p class="text-xs text-slate-500 dark:text-slate-400">Vehicle inspection history</p>
                </div>
              </div>
              <v-btn
                color="success"
                variant="tonal"
                prepend-icon="mdi-shield-plus"
                class="text-none"
                rounded="sm"
                @click="showSafetyCheckDialog = true"
              >
                New Safety Check
              </v-btn>
            </div>
            <SafetyChecksTable :items="safetyChecks" :loading="isLoading" />
          </div>
        </v-window-item>

        <!-- Maintenance Logs Tab -->
        <v-window-item value="maintenance">
          <div
            class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 transition-colors duration-300 mt-2"
          >
            <div
              class="flex items-center justify-between gap-4 p-5! border-b border-slate-200/50 dark:border-slate-700/50"
            >
              <div class="flex items-center gap-3">
                <div
                  class="w-9 h-9 rounded-sm bg-linear-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md shadow-violet-500/30"
                >
                  <v-icon icon="mdi-clipboard-list" size="20" color="white" />
                </div>
                <div>
                  <h2 class="text-sm font-bold text-slate-900 dark:text-white">Maintenance Logs</h2>
                  <p class="text-xs text-slate-500 dark:text-slate-400">Service and repair history</p>
                </div>
              </div>
              <v-btn
                color="primary"
                variant="tonal"
                prepend-icon="mdi-clipboard-plus"
                class="text-none"
                rounded="sm"
                @click="openAddMaintenanceDialog"
              >
                Add Record
              </v-btn>
            </div>
            <!-- Grouped expansion panels -->
            <v-expansion-panels variant="accordion" class="rounded-none">
              <v-expansion-panel
                v-for="group in maintenanceTypeGroups"
                :key="group.type.id"
                class="border-b border-slate-200/50 dark:border-slate-700/50 last:border-b-0"
              >
                <v-expansion-panel-title class="px-5!">
                  <div class="flex items-center gap-3 flex-1">
                    <v-icon icon="mdi-wrench" size="18" color="violet" />
                    <span class="text-sm font-semibold text-slate-800 dark:text-slate-200">{{ group.type.name }}</span>
                  </div>
                  <v-chip
                    size="small"
                    variant="tonal"
                    :color="group.records.length > 0 ? 'violet' : 'grey'"
                    class="font-semibold mr-2"
                  >
                    {{ group.records.length }} {{ group.records.length === 1 ? 'record' : 'records' }}
                  </v-chip>
                </v-expansion-panel-title>

                <v-expansion-panel-text class="pa-0!">
                  <!-- Empty state for this type -->
                  <div
                    v-if="group.records.length === 0"
                    class="flex flex-col items-center justify-center py-8 text-center bg-slate-50/50 dark:bg-slate-900/20"
                  >
                    <v-icon icon="mdi-clipboard-text-outline" size="32" color="grey-lighten-1" class="mb-2" />
                    <p class="text-xs text-slate-400 dark:text-slate-500">No records for this type yet</p>
                  </div>

                  <!-- Records list -->
                  <div
                    v-else
                    class="flex flex-col divide-y divide-slate-200/50 dark:divide-slate-700/50 bg-slate-50/50 dark:bg-slate-900/20"
                  >
                    <div
                      v-for="record in group.records"
                      :key="record.id"
                      class="px-5! py-3! flex flex-wrap items-center gap-x-6 gap-y-1"
                    >
                      <div>
                        <p class="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-bold mb-0.5">
                          Service Date
                        </p>
                        <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {{ formatDate(record.service_date) }}
                        </p>
                      </div>
                      <div>
                        <p class="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-bold mb-0.5">
                          Mileage
                        </p>
                        <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {{ record.mileage_at_service.toLocaleString() }} mi
                        </p>
                      </div>
                      <div>
                        <p class="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-bold mb-0.5">
                          Next Due Date
                        </p>
                        <p class="text-sm text-slate-700 dark:text-slate-300">
                          {{ record.next_due_date ? formatDate(record.next_due_date) : '—' }}
                        </p>
                      </div>
                      <div>
                        <p class="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-bold mb-0.5">
                          Next Due Mileage
                        </p>
                        <p class="text-sm text-slate-700 dark:text-slate-300">
                          {{ record.next_due_mileage ? record.next_due_mileage.toLocaleString() + ' mi' : '—' }}
                        </p>
                      </div>
                      <div class="ml-auto flex items-center gap-1">
                        <v-btn icon size="x-small" variant="text" @click="openEditRecordDialog(record)">
                          <v-icon icon="mdi-pencil" size="16" />
                        </v-btn>
                        <v-btn icon size="x-small" variant="text" color="error" @click="openDeleteRecordDialog(record)">
                          <v-icon icon="mdi-delete" size="16" />
                        </v-btn>
                      </div>
                    </div>
                  </div>
                </v-expansion-panel-text>
              </v-expansion-panel>
            </v-expansion-panels>
          </div>
        </v-window-item>
        <!-- Inspection Logs Tab -->
        <v-window-item value="inspections">
          <div
            class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-sm border border-white/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 transition-colors duration-300 mt-2"
          >
            <div
              class="flex items-center justify-between gap-4 p-5! border-b border-slate-200/50 dark:border-slate-700/50"
            >
              <div class="flex items-center gap-3">
                <div
                  class="w-9 h-9 rounded-sm bg-linear-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md shadow-amber-500/30"
                >
                  <v-icon icon="mdi-clipboard-check" size="20" color="white" />
                </div>
                <div>
                  <h2 class="text-sm font-bold text-slate-900 dark:text-white">Vehicle Inspection Logs</h2>
                  <p class="text-xs text-slate-500 dark:text-slate-400">DVIR reports from all trips</p>
                </div>
              </div>
            </div>
            <VehicleDvirTable :items="vehicleDvirReports" :loading="dvirLoading" />
          </div>
        </v-window-item>
      </v-window>
    </template>

    <!-- Dialogs -->
    <AddVehicleDialog
      ref="editDialogRef"
      v-model="showEditDialog"
      :vehicle="selectedVehicle"
      @submit="handleUpdateVehicle"
    />
    <ConfirmDeleteDialog
      ref="deleteDialogRef"
      v-model="showDeleteDialog"
      :message="`Are you sure you want to delete '${selectedVehicle?.name}'? This action cannot be undone.`"
      @confirm="handleDeleteVehicle"
    />
    <AddMaintenanceRecordDialog
      ref="addMaintenanceDialogRef"
      v-model="showAddMaintenanceDialog"
      :vehicle-id="vehicle?.id ?? ''"
      :current-mileage="vehicle?.current_mileage"
      :record="selectedRecord"
      @submit="handleAddMaintenanceRecord"
    />
    <ConfirmDeleteDialog
      ref="deleteRecordDialogRef"
      v-model="showDeleteRecordDialog"
      message="Are you sure you want to delete this maintenance record? This action cannot be undone."
      @confirm="handleDeleteMaintenanceRecord"
    />
    <SafetyCheckDialog
      v-model="showSafetyCheckDialog"
      :vehicle-id="vehicle?.id ?? ''"
      @completed="handleSafetyCheckCompleted"
    />
  </div>
</template>

<script setup lang="ts">
import AddVehicleDialog from '@/components/dashboard/dialogs/AddVehicleDialog.vue'
import SafetyCheckDialog from '@/components/dashboard/dialogs/SafetyCheckDialog.vue'
import ConfirmDeleteDialog from '@/components/dashboard/dialogs/ConfirmDeleteDialog.vue'
import AddMaintenanceRecordDialog from '@/components/dashboard/dialogs/AddMaintenanceRecordDialog.vue'
import { useVehicles } from '@/composables/api/core/organization/useVehicles'
import { useVehiclesStore } from '@/stores/vehicles'
import { storeToRefs } from 'pinia'
import { useSafetyChecks } from '@/composables/api/core/organization/useSafetyChecks'
import { useMaintenanceRecords } from '@/composables/api/core/organization/useMaintenanceRecords'
import { useMaintenanceTypes } from '@/composables/api/core/useMaintenanceTypes'
import { useMlPrediction, type MlPrediction } from '@/composables/api/core/organization/useMlPrediction'
import { useMlPredictionStream } from '@/composables/api/core/organization/useMlPredictionStream'
import { useNotification } from '@/composables/infrastructure/useNotification'
import type { Vehicle, VehicleInput, VehicleStatus } from '@/types/vehicle'
import type { MaintenanceRecord } from '@/types/maintenanceRecord'
import type { CreateMaintenanceRecordDto, UpdateMaintenanceRecordDto } from '@/types/maintenanceRecord'
import { statusColor, statusIcon, formatStatus, getVehicleAvatarClass } from '@/utils/vehicleFormatters'
import { STATUS_OPTIONS } from '@/constants/dashboardVehiclesConstants'
import { formatDate } from '@/utils/dateFormatters'
import SafetyChecksTable from '@/components/dashboard/tables/SafetyChecksTable.vue'
import VehicleDvirTable from '@/components/dashboard/tables/VehicleDvirTable.vue'
import { useDvirReports, type VehicleDvirReport } from '@/composables/api/core/organization/useDvirReports'

const route = useRoute()
const router = useRouter()
const { fetchVehicle, updateVehicle, updateVehicleStatus, deleteVehicle } = useVehicles()
const { isLoading } = storeToRefs(useVehiclesStore())
const notification = useNotification()

const vehicle = ref<Vehicle | null>(null)

const showEditDialog = ref(false)
const showDeleteDialog = ref(false)
const selectedVehicle = ref<Vehicle | undefined>()

const editDialogRef = ref<InstanceType<typeof AddVehicleDialog> | null>(null)
const deleteDialogRef = ref<InstanceType<typeof ConfirmDeleteDialog> | null>(null)
const { safetyChecks, fetchSafetyChecks } = useSafetyChecks()
const {
  maintenanceRecords,
  fetchMaintenanceRecords,
  createMaintenanceRecord,
  updateMaintenanceRecord,
  deleteMaintenanceRecord,
} = useMaintenanceRecords()
const { maintenanceTypes, fetchMaintenanceTypes } = useMaintenanceTypes()

const addMaintenanceDialogRef = ref<InstanceType<typeof AddMaintenanceRecordDialog> | null>(null)
const showAddMaintenanceDialog = ref(false)
const selectedRecord = ref<MaintenanceRecord | undefined>()
const deleteRecordDialogRef = ref<InstanceType<typeof ConfirmDeleteDialog> | null>(null)
const showDeleteRecordDialog = ref(false)

const showSafetyCheckDialog = ref(false)

const activeTab = ref('safety')

const { fetchDvirReportsByVehicle } = useDvirReports()
const vehicleDvirReports = ref<VehicleDvirReport[]>([])
const dvirLoading = ref(false)

// ML Prediction state. `predictionState` drives the five UI branches below —
// it's the single source of truth, derived from the fetched row's status plus
// a couple of terminal flags (skeleton on initial load, empty on 404).
type PredictionState = 'skeleton' | 'pending' | 'complete' | 'failed' | 'empty'
const predictionState = ref<PredictionState>('skeleton')
const prediction = ref<MlPrediction | null>(null)
const recalculating = ref(false)
const { fetchPrediction, recalculatePrediction } = useMlPrediction()

// SSE subscription that flips `pending` -> `complete` in real time when the
// ML service finishes scoring. The stream is always open while this page is
// mounted — covers both "already pending on load" and "user clicked Recalculate"
// without needing a separate start trigger.
const stream = useMlPredictionStream({
  onUpdate(event) {
    // Ignore events for other vehicles — the stream is org-scoped, not
    // vehicle-scoped, so Tab A viewing vehicle X shouldn't react to vehicle Y.
    if (event.vehicleId !== (route.params.id as string)) return

    prediction.value = {
      id: event.predictionId,
      vehicle_id: event.vehicleId,
      status: 'complete',
      probability: event.probability,
      prediction: event.prediction,
      tier: event.tier,
      features_encoded: event.features_encoded,
      error_message: null,
      created_at: prediction.value?.created_at ?? new Date().toISOString(),
      completed_at: new Date().toISOString(),
    }
    predictionState.value = 'complete'
  },
})

async function loadPrediction(vehicleId: string) {
  const { data, notFound, error } = await fetchPrediction(vehicleId)

  if (notFound) {
    predictionState.value = 'empty'
    prediction.value = null
    return
  }
  if (error || !data) {
    predictionState.value = 'failed'
    prediction.value = null
    return
  }

  prediction.value = data
  predictionState.value = data.status
}

async function handleRecalculate() {
  const vehicleId = route.params.id as string
  recalculating.value = true

  // Optimistic: flip to pending immediately so the button disables and the
  // user sees feedback without waiting on the network round-trip.
  predictionState.value = 'pending'

  const { error } = await recalculatePrediction(vehicleId)

  if (error) {
    recalculating.value = false
    notification.error('Failed to start prediction: ' + error.message)
    // Roll back to whatever state we were in before — refetch to be safe.
    await loadPrediction(vehicleId)
    return
  }

  // Refetch so we pick up the freshly-inserted pending row (id, created_at).
  await loadPrediction(vehicleId)
  recalculating.value = false
}

function tierColor(tier: string) {
  if (tier === 'Healthy') return 'success'
  if (tier === 'Attention Needed') return 'warning'
  return 'error'
}

function tierIcon(tier: string) {
  if (tier === 'Healthy') return 'mdi-check-circle'
  if (tier === 'Attention Needed') return 'mdi-alert'
  return 'mdi-alert-octagon'
}

function tierTextColor(tier: string) {
  if (tier === 'Healthy') return 'text-emerald-600 dark:text-emerald-400'
  if (tier === 'Attention Needed') return 'text-amber-600 dark:text-amber-400'
  return 'text-red-600 dark:text-red-400'
}

const FEATURE_LABELS: Record<string, string> = {
  Mileage: 'Mileage',
  Vehicle_Age: 'Vehicle Age',
  Service_History: 'Service Count',
  Maintenance_History: 'Maint. History',
  Tire_Condition: 'Tire Condition',
  Brake_Condition: 'Brake Condition',
  Battery_Status: 'Battery Status',
}

const ENCODED_LABELS: Record<string, Record<number, string>> = {
  Maintenance_History: { 0: 'Poor', 1: 'Fair', 2: 'Good' },
  Tire_Condition: { 0: 'Fail', 1: 'Pass' },
  Brake_Condition: { 0: 'Fail', 1: 'Pass' },
  Battery_Status: { 0: 'Fail', 1: 'Pass' },
}

function formatFeatureLabel(key: string) {
  return FEATURE_LABELS[key] ?? key
}

function formatFeatureValue(key: string, value: number) {
  if (key === 'Mileage') return value.toLocaleString() + ' mi'
  if (key === 'Vehicle_Age') return value + ' yr'
  if (key === 'Service_History') return String(value)
  return ENCODED_LABELS[key]?.[value] ?? String(value)
}

const maintenanceTypeGroups = computed(() =>
  maintenanceTypes.value.map((type) => ({
    type,
    records: [...maintenanceRecords.value.filter((r) => r.maintenance_type_id === type.id)].sort(
      (a, b) => new Date(b.service_date).getTime() - new Date(a.service_date).getTime(),
    ),
  })),
)

onMounted(async () => {
  const vehicleId = route.params.id as string
  const { data, error: vehicleError } = await fetchVehicle(vehicleId)
  if (vehicleError) {
    notification.error(`Failed to load vehicle: ${vehicleError.message}`)
  }
  vehicle.value = data

  await fetchSafetyChecks(vehicleId)

  const [maintenanceResult, typesResult] = await Promise.allSettled([
    fetchMaintenanceRecords(vehicleId),
    fetchMaintenanceTypes(),
  ])
  if (maintenanceResult.status === 'rejected') {
    notification.error('Failed to load maintenance records')
  }
  if (typesResult.status === 'rejected') {
    notification.error('Failed to load maintenance types')
  }

  // Fetch DVIR reports
  dvirLoading.value = true
  const { data: dvirData, error: dvirError } = await fetchDvirReportsByVehicle(vehicleId)
  if (dvirError) {
    notification.error(`Failed to load DVIR reports: ${dvirError.message}`)
  }
  vehicleDvirReports.value = dvirData
  dvirLoading.value = false

  // Fetch latest prediction + open the SSE stream. We start the stream
  // unconditionally: even a currently-complete prediction can flip to pending
  // via the Recalculate button, and the stream needs to be live when that
  // happens. void-awaited so the HTTP response for this page doesn't block on
  // the long-lived fetch.
  void stream.start()
  await loadPrediction(vehicleId)
})

onUnmounted(() => {
  stream.stop()
})

function openEditDialog(v: Vehicle) {
  selectedVehicle.value = v
  showEditDialog.value = true
}

function openDeleteDialog(v: Vehicle) {
  selectedVehicle.value = v
  showDeleteDialog.value = true
}

async function handleUpdateVehicle(data: VehicleInput) {
  if (!selectedVehicle.value) return

  try {
    const { error } = await updateVehicle(selectedVehicle.value.id, data)

    if (error) {
      notification.error('Failed to update vehicle: ' + error.message)
      return
    }

    notification.success('Vehicle updated successfully!')
    editDialogRef.value?.close()
    selectedVehicle.value = undefined
    const { data: fetched } = await fetchVehicle(route.params.id as string)
    vehicle.value = fetched
  } finally {
    // Always clear isSubmitting so the dialog's Save button can't get stuck.
    editDialogRef.value?.setSubmitting(false)
  }
}

async function handleStatusChange(vehicleId: string, status: VehicleStatus) {
  const { error } = await updateVehicleStatus(vehicleId, status)

  if (error) {
    notification.error('Failed to update status: ' + error.message)
  } else {
    notification.success('Status updated!')
    if (vehicle.value) vehicle.value = { ...vehicle.value, status }
  }
}

function openAddMaintenanceDialog() {
  selectedRecord.value = undefined
  showAddMaintenanceDialog.value = true
}

function openEditRecordDialog(record: MaintenanceRecord) {
  selectedRecord.value = record
  showAddMaintenanceDialog.value = true
}

function openDeleteRecordDialog(record: MaintenanceRecord) {
  selectedRecord.value = record
  showDeleteRecordDialog.value = true
}

async function handleAddMaintenanceRecord(dto: CreateMaintenanceRecordDto | UpdateMaintenanceRecordDto) {
  try {
    if (selectedRecord.value) {
      const { error } = await updateMaintenanceRecord(selectedRecord.value.id, dto as UpdateMaintenanceRecordDto)
      if (error) {
        notification.error('Failed to update record: ' + error.message)
        return
      }
      notification.success('Maintenance record updated!')
      addMaintenanceDialogRef.value?.close()
      selectedRecord.value = undefined
    } else {
      const { error } = await createMaintenanceRecord(dto as CreateMaintenanceRecordDto)
      if (error) {
        notification.error('Failed to save maintenance record: ' + error.message)
        return
      }
      notification.success('Maintenance record saved!')
      addMaintenanceDialogRef.value?.close()
    }
  } finally {
    // Always clear isSubmitting so the dialog's Save button can't get stuck.
    addMaintenanceDialogRef.value?.setSubmitting(false)
  }
}

async function handleDeleteMaintenanceRecord() {
  if (!selectedRecord.value) return

  deleteRecordDialogRef.value?.setLoading(true)
  const { error } = await deleteMaintenanceRecord(selectedRecord.value.id)
  deleteRecordDialogRef.value?.setLoading(false)

  if (error) {
    notification.error('Failed to delete record: ' + error.message)
  } else {
    notification.success('Maintenance record deleted!')
    deleteRecordDialogRef.value?.close()
    selectedRecord.value = undefined
  }
}

async function handleSafetyCheckCompleted() {
  await fetchSafetyChecks(route.params.id as string)
}

async function handleDeleteVehicle() {
  if (!selectedVehicle.value) return

  deleteDialogRef.value?.setLoading(true)
  const { error } = await deleteVehicle(selectedVehicle.value.id)
  deleteDialogRef.value?.setLoading(false)

  if (error) {
    notification.error('Failed to delete vehicle: ' + error.message)
  } else {
    notification.success('Vehicle deleted!')
    deleteDialogRef.value?.close()
    router.push({ name: 'dashboard-vehicles-fleet' })
  }
}
</script>
