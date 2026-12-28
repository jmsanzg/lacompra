export type Language = 'en' | 'fr' | 'de' | 'es'

export type ThemeId = 'white' | 'creme' | 'sage' | 'sky' | 'dark' | 'midnight'

export type TabId = 'purchase' | 'purchased' | 'settings'

export type DefaultGroupKey =
  | 'produce'
  | 'bakery'
  | 'meat'
  | 'deli'
  | 'fish'
  | 'dairy'
  | 'frozen'
  | 'pantry'
  | 'drinks'
  | 'snacks'
  | 'cleaning'
  | 'personal'
  | 'household'
  | 'baby'
  | 'pets'
  | 'other'

export interface Group {
  id: string
  name?: string
  defaultKey?: DefaultGroupKey
  color: string
  createdAt: number
}

export interface Item {
  id: string
  text: string
  quantity: number
  purchased: boolean
  groupId: string | null
  order: number
  createdAt: number
  updatedAt?: number
}

export interface ItemSection {
  key: string
  groupId: string | null
  color: string
  name?: string
  defaultKey?: DefaultGroupKey
  items: Item[]
}

export interface GroupOption {
  id: string
  label: string
  color: string
}

export interface SortPayload {
  sourceGroupId: string | null
  targetGroupId: string | null
  sourceIds: string[]
  targetIds: string[]
  movedId: string
}

export interface Settings {
  language: Language
  languageAuto: boolean
  theme: ThemeId
  showQuantities: boolean
}
