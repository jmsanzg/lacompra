import { computed, reactive, watch } from 'vue'
import {
  DATA_STORAGE_KEY,
  DEFAULT_GROUPS,
  DEFAULT_GROUP_COLORS,
  GROUP_COLOR_PALETTE,
  UNGROUPED_COLOR
} from '@/config'
import { classifyGrocery } from '@/data/groceries'
import type { DefaultGroupKey, Group, Item, ItemSection, SortPayload } from '@/types'

const DATA_VERSION = 2

interface StoreState {
  version: number
  groups: Group[]
  items: Item[]
}

interface AddItemInput {
  groupId: string | null
  purchased?: boolean
  text?: string
  quantity?: number
  after?: Item | null
}

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}_${crypto.randomUUID()}`
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

function createDefaultGroup(key: DefaultGroupKey, createdAt = Date.now()): Group {
  return {
    id: key,
    defaultKey: key,
    color: DEFAULT_GROUP_COLORS[key],
    createdAt
  }
}

function createDefaultGroups(): Group[] {
  const now = Date.now()
  return DEFAULT_GROUPS.map(key => createDefaultGroup(key, now))
}

function sanitizeText(value: unknown): string {
  return typeof value === 'string' ? value.slice(0, 120) : ''
}

function sanitizeQuantity(value: unknown): number {
  const number = Number(value)
  if (!Number.isFinite(number)) return 1
  return Math.min(999, Math.max(1, Math.round(number)))
}

function normalizeGroup(raw: unknown): Group | null {
  if (!raw || typeof raw !== 'object') return null
  const value = raw as Partial<Group>
  if (typeof value.id !== 'string' || !value.color || typeof value.color !== 'string') {
    return null
  }

  const defaultKey =
    typeof value.defaultKey === 'string' && DEFAULT_GROUPS.includes(value.defaultKey as DefaultGroupKey)
      ? (value.defaultKey as DefaultGroupKey)
      : undefined

  const name =
    defaultKey || typeof value.name !== 'string' || !value.name.trim()
      ? undefined
      : value.name.trim().slice(0, 32)

  return {
    id: value.id,
    ...(name ? { name } : {}),
    ...(defaultKey ? { defaultKey } : {}),
    color: value.color,
    createdAt: typeof value.createdAt === 'number' ? value.createdAt : Date.now()
  }
}

function normalizeItem(raw: unknown): Item | null {
  if (!raw || typeof raw !== 'object') return null
  const value = raw as Partial<Item>
  if (typeof value.id !== 'string') return null

  return {
    id: value.id,
    text: sanitizeText(value.text),
    quantity: sanitizeQuantity(value.quantity),
    purchased: value.purchased === true,
    groupId: typeof value.groupId === 'string' ? value.groupId : null,
    order: typeof value.order === 'number' && Number.isFinite(value.order) ? value.order : 0,
    createdAt: typeof value.createdAt === 'number' ? value.createdAt : Date.now(),
    ...(typeof value.updatedAt === 'number' ? { updatedAt: value.updatedAt } : {})
  }
}

function loadState(): StoreState {
  try {
    const raw = localStorage.getItem(DATA_STORAGE_KEY)
    if (!raw) {
      return { version: DATA_VERSION, groups: createDefaultGroups(), items: [] }
    }

    const parsed = JSON.parse(raw) as Partial<StoreState>
    const storedVersion = typeof parsed.version === 'number' ? parsed.version : 1
    const groups = Array.isArray(parsed.groups)
      ? parsed.groups.map(normalizeGroup).filter((group): group is Group => group !== null)
      : createDefaultGroups()

    if (storedVersion < 2 && !groups.some(group => group.defaultKey === 'deli')) {
      groups.push(createDefaultGroup('deli'))
    }

    const groupIds = new Set(groups.map(group => group.id))
    const items = Array.isArray(parsed.items)
      ? parsed.items
          .map(normalizeItem)
          .filter((item): item is Item => item !== null)
          .map(item => ({
            ...item,
            groupId: item.groupId && groupIds.has(item.groupId) ? item.groupId : null
          }))
      : []

    if (storedVersion < 2) {
      const meatGroup = groups.find(group => group.defaultKey === 'meat')
      const deliGroup = groups.find(group => group.defaultKey === 'deli')
      if (meatGroup && deliGroup) {
        for (const item of items) {
          if (item.groupId === meatGroup.id && classifyGrocery(item.text) === 'deli') {
            item.groupId = deliGroup.id
          }
        }
      }
    }

    return { version: DATA_VERSION, groups, items }
  } catch {
    return { version: DATA_VERSION, groups: createDefaultGroups(), items: [] }
  }
}

const state = reactive<StoreState>(loadState())

let saveTimer: ReturnType<typeof setTimeout> | undefined

function persistState() {
  if (typeof localStorage === 'undefined') return

  try {
    localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Keep the in-memory list usable even if storage is unavailable.
  }
}

watch(
  state,
  () => {
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(persistState, 160)
  },
  { deep: true }
)

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', persistState)
}

const items = computed(() => state.items)
const groups = computed(() => state.groups)

function getItem(id: string): Item | undefined {
  return state.items.find(item => item.id === id)
}

function getGroup(groupId: string | null): Group | undefined {
  return groupId ? state.groups.find(group => group.id === groupId) : undefined
}

function nextOrder(groupId: string | null, purchased: boolean): number {
  const siblings = state.items.filter(
    item => item.groupId === groupId && item.purchased === purchased
  )
  return siblings.length ? Math.max(...siblings.map(item => item.order)) + 1 : 0
}

function addItem(input: AddItemInput): Item {
  const groupId = input.groupId && getGroup(input.groupId) ? input.groupId : null
  const purchased = input.purchased ?? false
  let order: number

  if (input.after) {
    const anchor = getItem(input.after.id)
    if (anchor) {
      state.items
        .filter(
          item =>
            item.id !== anchor.id &&
            item.groupId === anchor.groupId &&
            item.purchased === anchor.purchased &&
            item.order > anchor.order
        )
        .forEach(item => {
          item.order += 1
        })
      order = anchor.order + 1
    } else {
      order = nextOrder(groupId, purchased)
    }
  } else {
    order = nextOrder(groupId, purchased)
  }

  const item: Item = {
    id: makeId('item'),
    text: sanitizeText(input.text),
    quantity: sanitizeQuantity(input.quantity ?? 1),
    purchased,
    groupId,
    order,
    createdAt: Date.now()
  }

  state.items.push(item)
  return item
}

function updateText(id: string, text: string) {
  const item = getItem(id)
  if (!item) return
  item.text = sanitizeText(text)
  item.updatedAt = Date.now()
}

function updateQuantity(id: string, quantity: number) {
  const item = getItem(id)
  if (!item) return
  item.quantity = sanitizeQuantity(quantity)
  item.updatedAt = Date.now()
}

function setPurchased(id: string, purchased: boolean) {
  const item = getItem(id)
  if (!item || item.purchased === purchased) return

  item.purchased = purchased
  item.order = nextOrder(item.groupId, purchased)
  item.updatedAt = Date.now()
}

function moveToGroup(id: string, groupId: string | null) {
  const item = getItem(id)
  if (!item) return

  const target = groupId && getGroup(groupId) ? groupId : null
  if (item.groupId === target) return

  item.groupId = target
  item.order = nextOrder(target, item.purchased)
  item.updatedAt = Date.now()
}

function removeItem(id: string): Item | null {
  const index = state.items.findIndex(item => item.id === id)
  if (index === -1) return null
  const [removed] = state.items.splice(index, 1)
  return removed ?? null
}

function restoreItem(item: Item) {
  if (getItem(item.id)) return

  const groupId = item.groupId && getGroup(item.groupId) ? item.groupId : null
  state.items.push({
    ...item,
    groupId,
    order: nextOrder(groupId, item.purchased)
  })
}

function clearPurchased(): Item[] {
  const removed = state.items.filter(item => item.purchased)
  state.items = state.items.filter(item => !item.purchased)
  return removed
}

function restoreItems(itemsToRestore: Item[]) {
  for (const item of itemsToRestore) {
    restoreItem(item)
  }
}

function applySort(payload: SortPayload) {
  const moved = getItem(payload.movedId)
  if (!moved) return

  moved.groupId =
    payload.targetGroupId && getGroup(payload.targetGroupId)
      ? payload.targetGroupId
      : null

  payload.targetIds.forEach((id, index) => {
    const item = getItem(id)
    if (item) item.order = index
  })

  payload.sourceIds.forEach((id, index) => {
    const item = getItem(id)
    if (item) item.order = index
  })

  moved.updatedAt = Date.now()
}

function sectionsFor(purchased: boolean): ItemSection[] {
  const byGroup = new Map<string | null, Item[]>()

  for (const item of state.items) {
    if (item.purchased !== purchased) continue
    const groupItems = byGroup.get(item.groupId) ?? []
    groupItems.push(item)
    byGroup.set(item.groupId, groupItems)
  }

  const sections: ItemSection[] = []

  for (const group of state.groups) {
    const groupItems = byGroup.get(group.id)
    if (!groupItems?.length) continue

    sections.push({
      key: group.id,
      groupId: group.id,
      color: group.color,
      ...(group.name ? { name: group.name } : {}),
      ...(group.defaultKey ? { defaultKey: group.defaultKey } : {}),
      items: [...groupItems].sort(
        (a, b) => a.order - b.order || a.createdAt - b.createdAt
      )
    })
  }

  const ungrouped = byGroup.get(null)
  if (ungrouped?.length) {
    sections.push({
      key: 'ungrouped',
      groupId: null,
      color: UNGROUPED_COLOR,
      items: [...ungrouped].sort(
        (a, b) => a.order - b.order || a.createdAt - b.createdAt
      )
    })
  }

  return sections
}

function addGroup(name: string): Group {
  const cleanName = name.trim().slice(0, 32)
  const group: Group = {
    id: makeId('group'),
    name: cleanName,
    color: GROUP_COLOR_PALETTE[state.groups.length % GROUP_COLOR_PALETTE.length] ?? '#22c55e',
    createdAt: Date.now()
  }
  state.groups.push(group)
  return group
}

function removeGroup(groupId: string): Group | null {
  const index = state.groups.findIndex(group => group.id === groupId)
  if (index === -1) return null

  const [removed] = state.groups.splice(index, 1)
  for (const item of state.items) {
    if (item.groupId === groupId) {
      item.groupId = null
      item.updatedAt = Date.now()
    }
  }

  return removed ?? null
}

function restoreDefaultGroups(): Group[] {
  const existingKeys = new Set(
    state.groups
      .map(group => group.defaultKey)
      .filter((key): key is DefaultGroupKey => Boolean(key))
  )
  const now = Date.now()
  const added: Group[] = []

  for (const key of DEFAULT_GROUPS) {
    if (existingKeys.has(key)) continue
    const group = createDefaultGroup(key, now)
    state.groups.push(group)
    added.push(group)
  }

  return added
}

function resetAll() {
  state.version = DATA_VERSION
  state.groups = createDefaultGroups()
  state.items = []
  persistState()
}

export function useShoppingList() {
  return {
    items,
    groups,
    sectionsFor,
    getGroup,
    addItem,
    updateText,
    updateQuantity,
    setPurchased,
    moveToGroup,
    removeItem,
    restoreItem,
    clearPurchased,
    restoreItems,
    applySort,
    addGroup,
    removeGroup,
    restoreDefaultGroups,
    resetAll
  }
}
