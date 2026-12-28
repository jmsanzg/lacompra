import '@fontsource-variable/nunito-sans'
import './assets/main.css'

import { createApp } from 'vue'
import ui from '@nuxt/ui/vue-plugin'
import { registerSW } from 'virtual:pwa-register'
import App from './App.vue'
import { isNativePlatform } from './composables/useNativePlatform'
import { i18n } from './i18n'

const app = createApp(App)

app.use(i18n)
app.use(ui)
app.mount('#app')

// The Android/iOS builds bundle their assets in the native project, so a
// service worker is unnecessary there. Keep it for the deployed web app.
if (!isNativePlatform()) {
  registerSW({ immediate: true })
}

const VERSION_RELOAD_KEY = 'lacompra:version-reload'

async function checkForNewVersion() {
  if (import.meta.env.DEV) return

  try {
    const response = await fetch(
      `${import.meta.env.BASE_URL}version.json?t=${Date.now()}`,
      { cache: 'no-store' }
    )
    if (!response.ok) return

    const data = (await response.json()) as { version?: string }
    if (!data.version || data.version === __BUILD_ID__) return
    if (sessionStorage.getItem(VERSION_RELOAD_KEY) === data.version) return

    sessionStorage.setItem(VERSION_RELOAD_KEY, data.version)

    // Drop the old service worker and caches so the reload cannot serve the
    // previous build again.
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations()
      await Promise.all(registrations.map(registration => registration.unregister()))
    }
    if ('caches' in window) {
      const keys = await caches.keys()
      await Promise.all(keys.map(key => caches.delete(key)))
    }

    window.location.reload()
  } catch {
    // Offline or version file unavailable: keep the current build.
  }
}

void checkForNewVersion()

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') void checkForNewVersion()
})
