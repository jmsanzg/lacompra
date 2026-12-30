import { reactive, watch } from 'vue'
import { LANGUAGES, SETTINGS_STORAGE_KEY, THEMES } from '@/config'
import type { Language, Settings, ThemeId } from '@/types'

const SUPPORTED_LANGUAGES = LANGUAGES.map(language => language.id)

function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && SUPPORTED_LANGUAGES.includes(value as Language)
}

function isTheme(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEMES.some(theme => theme.id === value)
}

function detectBrowserLanguage(): Language {
  if (typeof navigator === 'undefined') return 'en'

  const candidates = [...(navigator.languages ?? []), navigator.language].filter(Boolean)
  for (const candidate of candidates) {
    const base = candidate.toLowerCase().split('-')[0]
    if (isLanguage(base)) return base
  }

  return 'en'
}

function getDefaultSettings(): Settings {
  return {
    language: detectBrowserLanguage(),
    languageAuto: true,
    theme: 'white',
    showQuantities: true
  }
}

function loadSettings(): Settings {
  const fallback = getDefaultSettings()

  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return fallback

    const parsed = JSON.parse(raw) as Partial<Settings>
    return {
      language: isLanguage(parsed.language) ? parsed.language : fallback.language,
      languageAuto:
        typeof parsed.languageAuto === 'boolean'
          ? parsed.languageAuto
          : !parsed.language,
      theme: isTheme(parsed.theme) ? parsed.theme : fallback.theme,
      showQuantities:
        typeof parsed.showQuantities === 'boolean'
          ? parsed.showQuantities
          : fallback.showQuantities
    }
  } catch {
    return fallback
  }
}

const settings = reactive<Settings>(loadSettings())

function getTheme(themeId: ThemeId) {
  return THEMES.find(theme => theme.id === themeId) ?? THEMES[0]!
}

function applyTheme(themeId: ThemeId) {
  if (typeof document === 'undefined') return

  const theme = getTheme(themeId)
  const root = document.documentElement
  root.dataset.theme = theme.id
  root.classList.toggle('dark', theme.dark)
  root.style.colorScheme = theme.dark ? 'dark' : 'light'

  const meta = document.getElementById('theme-color-meta')
  if (meta) meta.setAttribute('content', theme.themeColor)
}

let saveTimer: ReturnType<typeof setTimeout> | undefined

function persistSettings() {
  if (typeof localStorage === 'undefined') return

  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Storage may be full or disabled; the app keeps working in memory.
  }
}

watch(
  settings,
  () => {
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(persistSettings, 120)
  },
  { deep: true }
)

watch(() => settings.theme, applyTheme, { immediate: true })

function setLanguage(language: Language) {
  settings.language = language
  settings.languageAuto = false
}

function setTheme(theme: ThemeId) {
  settings.theme = theme
}

function setShowQuantities(value: boolean) {
  settings.showQuantities = value
}

function resetSettings() {
  const defaults = getDefaultSettings()
  settings.language = defaults.language
  settings.languageAuto = true
  settings.theme = defaults.theme
  settings.showQuantities = defaults.showQuantities
  persistSettings()
}

export function useSettings() {
  return {
    settings,
    setLanguage,
    setTheme,
    setShowQuantities,
    resetSettings
  }
}
