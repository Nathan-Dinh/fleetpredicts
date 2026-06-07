<template>
  <div class="pt-16! max-sm:pt-14! pb-6! px-6 max-lg:px-4 max-sm:px-3">
    <!-- Page Header -->
    <div class="relative mb-6!">
      <div class="relative flex items-center justify-between max-sm:flex-col max-sm:items-start max-sm:gap-4">
        <div>
          <div class="flex items-center gap-3 max-sm:gap-2 mb-2!">
            <h1 class="text-3xl max-sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome back, {{ userName }}
            </h1>
          </div>
          <p class="text-sm max-sm:text-xs text-gray-500 dark:text-gray-400">
            Here's what's happening with FleetPredict
          </p>
        </div>
      </div>
    </div>

    <!-- Sliding Tab Navigation -->
    <v-tabs
      v-model="activeTab"
      slider-color="primary"
      class="mb-6! rounded-sm bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white/50 dark:border-slate-700/50"
    >
      <v-tab value="vehicles-overview" class="text-none font-semibold">
        <v-icon icon="mdi-car-outline" size="18" class="mr-2" />
        Vehicle Overview
      </v-tab>
      <v-tab value="trips-overview" class="text-none font-semibold">
        <v-icon icon="mdi-road-variant" size="18" class="mr-2" />
        Trip Overview
      </v-tab>
      <v-tab value="ai-insights" class="text-none font-semibold">
        <v-icon icon="mdi-brain" size="18" class="mr-2" />
        AI Insights
      </v-tab>
    </v-tabs>

    <!-- Tab Content -->
    <v-tabs-window v-model="activeTab">
      <!-- Vehicles Overview Tab -->
      <v-tabs-window-item value="vehicles-overview">
        <DashboardVehiclesOverview />
      </v-tabs-window-item>

      <!-- Trips Overview Tab -->
      <v-tabs-window-item value="trips-overview">
        <v-tabs
          v-model="tripsSubTab"
          slider-color="primary"
          class="mb-6! rounded-sm bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white/50 dark:border-slate-700/50"
        >
          <v-tab value="overview" class="text-none font-semibold">
            <v-icon icon="mdi-view-dashboard-outline" size="18" class="mr-2" />
            Overview
          </v-tab>
          <v-tab value="trips" class="text-none font-semibold">
            <v-icon icon="mdi-map-outline" size="18" class="mr-2" />
            Trips
          </v-tab>
        </v-tabs>

        <v-tabs-window v-model="tripsSubTab">
          <v-tabs-window-item value="overview">
            <DashboardTripsOverview />
          </v-tabs-window-item>
          <v-tabs-window-item value="trips">
            <DashboardTripsMap v-if="tripsSubTab === 'trips'" />
          </v-tabs-window-item>
        </v-tabs-window>
      </v-tabs-window-item>

      <!-- AI Insights Tab -->
      <v-tabs-window-item value="ai-insights">
        <DashboardAiInsights />
      </v-tabs-window-item>
    </v-tabs-window>
  </div>
</template>

<script setup lang="ts">
import DashboardVehiclesOverview from '@/pages/dashboard/management/DashboardVehiclesOverview.vue'
import DashboardTripsOverview from '@/pages/dashboard/management/DashboardTripsOverview.vue'
import DashboardTripsMap from '@/pages/dashboard/management/DashboardTripsMap.vue'
import DashboardAiInsights from '@/pages/dashboard/management/DashboardAiInsights.vue'
import { useAuth0 } from '@auth0/auth0-vue'
import { useAuthStore } from '@/stores/auth'
import { formatMemberName } from '@/utils/memberFormatters'

const route = useRoute()
const router = useRouter()
const { user } = useAuth0()
const authStore = useAuthStore()

const activeTab = ref((route.query.tab as string) || 'overview')
const tripsSubTab = ref<'overview' | 'trips'>('overview')

watch(
  () => route.query.tab,
  (tab) => {
    activeTab.value = (tab as string) || 'overview'
  },
)

watch(activeTab, (tab) => {
  const currentTab = (route.query.tab as string) || 'overview'
  if (tab !== currentTab) {
    router.replace({ query: tab === 'overview' ? {} : { tab } })
  }
})

const userName = computed(() => {
  const profile = authStore.profile
  if (profile) {
    return formatMemberName({ ...profile, email: user.value?.email ?? '' })
  }
  return 'User'
})
</script>
