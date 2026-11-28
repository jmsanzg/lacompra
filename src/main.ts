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
