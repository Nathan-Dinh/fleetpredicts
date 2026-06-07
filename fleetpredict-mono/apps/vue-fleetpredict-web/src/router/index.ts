import { createRouter, createWebHistory } from 'vue-router'
import { watch } from 'vue'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/layouts/PublicLayout.vue'),
    },
    {
      path: '/dashboard',
      component: () => import('@/layouts/DashboardManagementLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'dashboard-home',
          component: () => import('@/pages/dashboard/management/DashboardHome.vue'),
        },
        {
          path: 'overview',
          redirect: '/dashboard',
        },
        {
          path: 'trips',
          redirect: '/dashboard/trips/log',
          children: [
            {
              path: 'overview',
              redirect: '/dashboard?tab=trips-overview',
            },
            {
              path: 'log',
              name: 'dashboard-trips',
              component: () => import('@/pages/dashboard/management/DashboardTrips.vue'),
            },
            {
              path: 'log/:id',
              name: 'dashboard-trip-detail',
              component: () => import('@/pages/dashboard/management/DashboardTripDetail.vue'),
            },
          ],
        },
        {
          path: 'fleet',
          redirect: '/dashboard/fleet/vehicles',
          children: [
            {
              path: 'overview',
              redirect: '/dashboard?tab=vehicles-overview',
            },
            {
              path: 'vehicles',
              name: 'dashboard-vehicles-fleet',
              component: () => import('@/pages/dashboard/management/DashboardVehiclesFleet.vue'),
            },
            {
              path: 'vehicles/:id',
              name: 'dashboard-vehicle-detail',
              component: () => import('@/pages/dashboard/management/DashboardVehicleDetail.vue'),
            },
            {
              path: 'vehicles/:id/safety-check',
              name: 'dashboard-vehicle-safety-check',
              component: () => import('@/pages/dashboard/management/DashboardSafetyCheck.vue'),
            },
          ],
        },
        {
          path: 'organization',
          name: 'dashboard-organization',
          component: () => import('@/pages/dashboard/management/DashboardOrganization.vue'),
          meta: { requiresRole: ['owner', 'admin'] },
        },
        {
          path: 'profile',
          name: 'dashboard-profile',
          component: () => import('@/pages/dashboard/management/DashboardProfile.vue'),
        },
      ],
    },
    {
      path: '/member',
      component: () => import('@/layouts/DashboardMemberLayout.vue'),
      meta: { requiresAuth: true, requiresRole: ['member'] },
      children: [
        {
          path: '',
          name: 'member-home',
          component: () => import('@/pages/dashboard/member/MemberHome.vue'),
        },
        {
          path: 'trips',
          name: 'member-trips',
          component: () => import('@/pages/dashboard/member/MemberTripHistory.vue'),
        },
        {
          path: 'trips/:id',
          name: 'member-trip-detail',
          component: () => import('@/pages/dashboard/member/MemberTripDetail.vue'),
        },
        {
          path: 'fleet/vehicles/:id',
          name: 'member-vehicle-detail',
          component: () => import('@/pages/dashboard/member/MemberVehicleDetail.vue'),
        },
        {
          path: 'profile',
          name: 'member-profile',
          component: () => import('@/pages/dashboard/management/DashboardProfile.vue'),
        },
      ],
    },
  ],
})

router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore()

  // The purpose of this is wait for auth0 to reslove the user session
  if (authStore.isLoading) {
    // Waits until loading is true
    await new Promise<void>((resolve) => {
      const unwatch = watch(
        () => authStore.isLoading,
        (loading) => {
          if (!loading) {
            unwatch()
            resolve()
          }
        },
      )
    })
  }

  if (to.name === 'home' && authStore.isAuthenticated) {
    const isMember = authStore.role === 'member'
    return next({ name: isMember ? 'member-home' : 'dashboard-home' })
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next({ name: 'home' })
  }

  if (to.meta.requiresRole) {
    const allowed = to.meta.requiresRole as string[]
    if (!authStore.role || !allowed.includes(authStore.role)) {
      const isMember = authStore.role === 'member'
      return next({ name: isMember ? 'member-home' : 'dashboard-home' })
    }
  }

  next()
})

export default router
