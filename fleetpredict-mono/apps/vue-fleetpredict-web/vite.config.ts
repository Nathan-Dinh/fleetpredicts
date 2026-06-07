import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { Vuetify3Resolver } from 'unplugin-vue-components/resolvers'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      tailwindcss(),
      vue(),
      vueJsx(),
      vueDevTools(),
      AutoImport({
        imports: ['vue', 'vue-router', 'pinia'],
        dirs: ['./src/composables/**', './src/stores'],
        dts: './src/auto-imports.d.ts',
        vueTemplate: true,
      }),
      Components({
        dirs: ['./src/components'],
        resolvers: [Vuetify3Resolver()],
        dts: './src/components.d.ts',
      }),
    ],
    server: {
      proxy: {
        '/core/api': {
          target: env.VITE_CORE_API_URL,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/core/, ''),
        },
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-vue': ['vue', 'vue-router', 'pinia'],
            'vendor-vuetify': ['vuetify'],
            'vendor-mapbox': ['mapbox-gl'],
            'vendor-charts': ['chart.js', 'vue-chartjs'],
            'vendor-supabase': ['@supabase/supabase-js'],
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
