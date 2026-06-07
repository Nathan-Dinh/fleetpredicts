// Single source of truth for theme colors.
// vuetify.ts imports from here. CSS variables in main.css
// must be kept in sync with these values manually.

export const colors = {
  light: {
    background: '#f8fafc',
    surface: '#ffffff',
    surfaceVariant: '#f1f5f9',
    surfaceElevated: '#f8fafc',
    border: '#e2e8f0',
    borderHover: '#cbd5e1',
    textPrimary: '#0f172a',
    textSecondary: '#334155',
    textMuted: '#64748b',
    brand: '#0ea5e9',
    brandHover: '#0284c7',
    brandLight: '#7dd3fc',
    error: '#ef4444',
    warning: '#f59e0b',
    success: '#10b981',
    info: '#0ea5e9',
  },
  dark: {
    background: '#0f172a',
    surface: '#1e293b',
    surfaceVariant: '#1e293b',
    surfaceElevated: '#334155',
    surfaceWarm: '#261f1a',
    borderWarm: '#3d3229',
    border: '#334155',
    borderHover: '#475569',
    textPrimary: '#ffffff',
    textSecondary: '#cbd5e1',
    textMuted: '#94a3b8',
    brand: '#0ea5e9',
    brandHover: '#0284c7',
    brandLight: '#38bdf8',
    error: '#f87171',
    warning: '#fbbf24',
    success: '#34d399',
    info: '#38bdf8',
  },
} as const

// Chart.js color palette — references theme colors for consistency.
export const chartColors = {
  success: colors.light.success,        // #10b981
  warning: colors.light.warning,        // #f59e0b
  error: colors.light.error,            // #ef4444
  neutral: '#6b7280',                   // gray-500 (pie chart segments)
  brand: colors.light.brand,            // #0ea5e9
  brandAlpha70: 'rgba(14, 165, 233, 0.7)',
  successAlpha10: 'rgba(16, 185, 129, 0.1)',
} as const

// Dynamic chart helpers — pass isDark from the component's useTheme().
export function chartTickColor(isDark: boolean): string {
  return isDark ? colors.dark.textMuted : colors.light.textMuted
}

export function chartGridColor(isDark: boolean): string {
  return isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.04)'
}

export function chartSurfaceColor(isDark: boolean): string {
  return isDark ? colors.dark.surface : colors.light.surface
}
