import { computed, ref, shallowRef } from 'vue'
import { isNativePlatform } from './useNativePlatform'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

const deferredPrompt = shallowRef<BeforeInstallPromptEvent | null>(null)
const isInstalled = ref(false)
const isIos = ref(false)
const installedDuringSession = ref(false)
let initialized = false

function updateInstalledState() {
  if (typeof window === 'undefined') return
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  isInstalled.value = standalone || installedDuringSession.value
}

function init() {
  if (initialized || typeof window === 'undefined' || isNativePlatform()) return
  initialized = true

  isIos.value = /iphone|ipad|ipod/i.test(navigator.userAgent)
  updateInstalledState()

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    deferredPrompt.value = event as BeforeInstallPromptEvent
  })

  window.addEventListener('appinstalled', () => {
    installedDuringSession.value = true
    deferredPrompt.value = null
    updateInstalledState()
  })

  window
    .matchMedia('(display-mode: standalone)')
    .addEventListener('change', updateInstalledState)
}

const canPromptInstall = computed(
  () => !isInstalled.value && Boolean(deferredPrompt.value)
)

async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const prompt = deferredPrompt.value
  if (!prompt) return 'unavailable'

  await prompt.prompt()
  const choice = await prompt.userChoice
  deferredPrompt.value = null

  if (choice.outcome === 'accepted') {
    installedDuringSession.value = true
    updateInstalledState()
  }

  return choice.outcome
}

export function usePwaInstall() {
  init()

  return {
    isInstalled,
    isIos,
    canPromptInstall,
    promptInstall
  }
}
