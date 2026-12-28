import type { DefaultGroupKey, Language, ThemeId } from './types'

export interface LanguageOption {
  id: Language
  label: string
  flag: string
}

export const LANGUAGES: LanguageOption[] = [
  { id: 'en', label: 'English', flag: '🇬🇧' },
  { id: 'fr', label: 'Français', flag: '🇫🇷' },
  { id: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { id: 'es', label: 'Español', flag: '🇪🇸' }
]

export interface ThemeOption {
  id: ThemeId
  labelKey: string
  dark: boolean
  themeColor: string
  preview: {
    background: string
    surface: string
    accent: string
    text: string
  }
}

export const THEMES: ThemeOption[] = [
  {
    id: 'white',
    labelKey: 'theme.white',
    dark: false,
    themeColor: '#f4f6f8',
    preview: { background: '#eef1f5', surface: '#ffffff', accent: '#16a34a', text: '#18211d' }
  },
  {
    id: 'creme',
    labelKey: 'theme.creme',
    dark: false,
    themeColor: '#efe7d8',
    preview: { background: '#efe7d8', surface: '#fffaf0', accent: '#c2410c', text: '#33291c' }
  },
  {
    id: 'sage',
    labelKey: 'theme.sage',
    dark: false,
    themeColor: '#e3ece2',
    preview: { background: '#e3ece2', surface: '#f8fbf7', accent: '#15803d', text: '#1f2a22' }
  },
  {
    id: 'sky',
    labelKey: 'theme.sky',
    dark: false,
    themeColor: '#e2edf7',
    preview: { background: '#e2edf7', surface: '#ffffff', accent: '#0369a1', text: '#16263a' }
  },
  {
    id: 'dark',
    labelKey: 'theme.dark',
    dark: true,
    themeColor: '#101211',
    preview: { background: '#101211', surface: '#1e221f', accent: '#4ade80', text: '#f3f5f2' }
  },
  {
    id: 'midnight',
    labelKey: 'theme.midnight',
    dark: true,
    themeColor: '#0b1020',
    preview: { background: '#0b1020', surface: '#18213a', accent: '#a78bfa', text: '#eef1fb' }
  }
]

export const DEFAULT_GROUP_COLORS: Record<DefaultGroupKey, string> = {
  produce: '#22c55e',
  bakery: '#f59e0b',
  meat: '#ef4444',
  deli: '#e11d48',
  fish: '#0ea5e9',
  dairy: '#eab308',
  frozen: '#06b6d4',
  pantry: '#a16207',
  drinks: '#8b5cf6',
  snacks: '#ec4899',
  cleaning: '#14b8a6',
  personal: '#f97316',
  household: '#64748b',
  baby: '#f472b6',
  pets: '#84cc16',
  other: '#94a3b8'
}

export const DEFAULT_GROUPS: DefaultGroupKey[] = [
  'produce',
  'bakery',
  'meat',
  'deli',
  'fish',
  'dairy',
  'frozen',
  'pantry',
  'drinks',
  'snacks',
  'cleaning',
  'personal',
  'household',
  'baby',
  'pets',
  'other'
]

export const GROUP_COLOR_PALETTE = [
  '#f97316',
  '#84cc16',
  '#06b6d4',
  '#a855f7',
  '#ef4444',
  '#14b8a6',
  '#eab308',
  '#ec4899',
  '#3b82f6',
  '#22c55e'
]

export const UNGROUPED_COLOR = '#94a3b8'

export const SETTINGS_STORAGE_KEY = 'lacompra:settings:v1'
export const DATA_STORAGE_KEY = 'lacompra:data:v1'
