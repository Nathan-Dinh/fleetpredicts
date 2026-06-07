import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'

export interface NavItem {
  label: string
  to: string
  icon: string
}

const managementNavItems: NavItem[] = [
  {
    label: 'Home',
    to: '/dashboard',
    icon: 'mdi-home-outline',
  },
  {
    label: 'Trips',
    to: '/dashboard/trips',
    icon: 'mdi-road-variant',
  },
  {
    label: 'Fleet',
    to: '/dashboard/fleet',
    icon: 'mdi-car-outline',
  },
]

const memberNavItems: NavItem[] = [
  {
    label: 'Home',
    to: '/member',
    icon: 'mdi-home-outline',
  },
  {
    label: 'Trip History',
    to: '/member/trips',
    icon: 'mdi-road-variant',
  },
]

export const useNavigationStore = defineStore('navigation', () => {
  const route = useRoute()
  const navItems = ref<NavItem[]>(managementNavItems)

  // Derive the active item from the current route. Roots match exactly so
  // "/dashboard" doesn't also claim "/dashboard/fleet"; everything else
  // matches on prefix so sub-pages (e.g. /dashboard/fleet/:id) still show
  // the parent nav label in the header breadcrumb.
  const activeNavItem = computed<NavItem | null>(() => {
    const path = route.path
    return (
      navItems.value.find((item) => {
        if (item.to === '/dashboard' || item.to === '/member') return path === item.to
        return path === item.to || path.startsWith(item.to + '/')
      }) ?? null
    )
  })
  const activeLabel = computed(() => activeNavItem.value?.label ?? '')
  const activePath = computed(() => activeNavItem.value?.to ?? '')

  function setNavMode(mode: 'management' | 'member') {
    navItems.value = mode === 'member' ? memberNavItems : managementNavItems
  }

  return {
    navItems,
    activeNavItem,
    activeLabel,
    activePath,
    setNavMode,
  }
})
