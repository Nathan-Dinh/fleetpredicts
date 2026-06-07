import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'

import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { colors } from '@/styles/colors'

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          background: colors.light.background,
          surface: colors.light.surface,
          primary: colors.light.brand,
          secondary: colors.light.textMuted,
          error: colors.light.error,
          warning: colors.light.warning,
          success: colors.light.success,
          info: colors.light.info,
        },
      },
      dark: {
        dark: true,
        colors: {
          background: colors.dark.background,
          surface: colors.dark.surface,
          primary: colors.dark.brand,
          secondary: colors.dark.textMuted,
          error: colors.dark.error,
          warning: colors.dark.warning,
          success: colors.dark.success,
          info: colors.dark.info,
        },
      },
      public: {
        dark: false,
        colors: {
          background: colors.light.background,
          surface: colors.light.surface,
          primary: colors.light.brand,
          secondary: colors.light.textPrimary,
          error: colors.light.error,
          warning: colors.light.warning,
          success: colors.light.success,
          info: colors.light.info,
        },
      },
    },
  },
})
