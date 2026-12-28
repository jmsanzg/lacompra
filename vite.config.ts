import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import ui from '@nuxt/ui/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const base = mode === 'gh-pages' ? '/lacompra/' : '/'
  const buildId = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
  const versionPlugin: Plugin = {
    name: 'lacompra-version',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ version: buildId })
      })
    }
  }

  return {
    base,
    define: {
      __BUILD_ID__: JSON.stringify(buildId)
    },
    plugins: [
      vue(),
      ui({
        router: false,
        colorMode: false,
        ui: {
          colors: {
            primary: 'green',
            neutral: 'slate'
          }
        },
        icon: {
          clientBundle: {
            scan: {
              globInclude: ['**/*.{vue,ts}']
            }
          }
        }
      }),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'icon.svg', 'apple-touch-icon.png'],
        manifest: {
          id: base,
          name: 'La Compra — Shopping list',
          short_name: 'La Compra',
          description: 'A simple, private shopping list that works offline.',
          lang: 'en',
          start_url: base,
          scope: base,
          display: 'standalone',
          orientation: 'portrait-primary',
          background_color: '#f4f6f8',
          theme_color: '#16a34a',
          categories: ['shopping', 'productivity', 'food'],
          icons: [
            {
              src: 'pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png'
            },
            {
              src: 'pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png'
            },
            {
              src: 'pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable'
            }
          ]
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,ico,woff,woff2}'],
          navigateFallback: `${base}index.html`,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true
        },
        devOptions: {
          enabled: false
        }
      }),
      versionPlugin
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    }
  }
})
