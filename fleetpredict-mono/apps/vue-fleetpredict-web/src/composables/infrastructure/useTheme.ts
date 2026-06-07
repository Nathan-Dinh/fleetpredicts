import { ref, computed } from 'vue'
import { useTheme as useVuetifyTheme } from 'vuetify'

const THEME_STORAGE_KEY = 'fleetpredict-theme'

export type ThemeMode = 'light' | 'dark'

// Singleton state - shared across all components
const themeMode = ref<ThemeMode>('light')

export function useTheme() {
  const vuetifyTheme = useVuetifyTheme()

  const isDark = computed(() => themeMode.value === 'dark')
  const currentTheme = computed(() => vuetifyTheme.global.name.value)

  function initTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null
    if (savedTheme && isValidTheme(savedTheme)) {
      setTheme(savedTheme)
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      setTheme(prefersDark ? 'dark' : 'light')
    }
  }

  function isValidTheme(theme: string): theme is ThemeMode {
    return ['light', 'dark'].includes(theme)
  }

  function toggleTheme() {
    setTheme(themeMode.value === 'dark' ? 'light' : 'dark')
  }

  function setTheme(mode: ThemeMode) {
    themeMode.value = mode
    localStorage.setItem(THEME_STORAGE_KEY, mode)

    vuetifyTheme.change(mode)

    if (mode === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  return {
    themeMode,
    isDark,
    currentTheme,
    initTheme,
    toggleTheme,
    setTheme,
  }
}
