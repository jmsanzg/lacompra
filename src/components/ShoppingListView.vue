<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { DEFAULT_GROUP_COLORS } from '@/config'
import { useShoppingList } from '@/composables/useShoppingList'
import { useSnackbar } from '@/composables/useSnackbar'
import { useSettings } from '@/composables/useSettings'
import { grocerySuggestions } from '@/data/groceries'
import type { GroceryItem } from '@/data/groceries'
import { groupLabel, sortGroupsByLabel } from '@/i18n/groupLabel'
import type { DefaultGroupKey, Group, Item } from '@/types'
import EmptyState from './EmptyState.vue'
import GroupSection from './GroupSection.vue'

const props = defineProps<{
  mode: 'purchase' | 'purchased'
}>()

const { t } = useI18n()
const list = useShoppingList()
const { show } = useSnackbar()
const { settings } = useSettings()

const isPurchasedView = computed(() => props.mode === 'purchased')
const sections = computed(() =>
  sortGroupsByLabel(list.sectionsFor(isPurchasedView.value), t, settings.language)
)
const totalItems = computed(() => list.items.value.length)

const leavingIds = ref<string[]>([])
const quickText = ref('')
const quickInput = ref<HTMLInputElement | null>(null)
const quickGroupId = ref<string | null>(null)
const quickInputFocused = ref(false)
const groupMenuOpen = ref(false)
const pendingGroupSelection = ref(false)
let quickBlurTimer: ReturnType<typeof setTimeout> | undefined
let promptTimer: ReturnType<typeof setTimeout> | undefined

// Moving an item between two Sortable lists makes Sortable move the real DOM
// node across Vue components. Without remounting both group sections, Vue can
// leave that moved node behind while rendering the item again in the target
// group, producing a duplicated, non-interactive row.
const groupRevisions = ref<Record<string, number>>({})

function revisionFor(key: string): number {
  return groupRevisions.value[key] ?? 0
}

const quickGroup = computed<Group | null>(
  () => list.getGroup(quickGroupId.value) ?? null
)

const quickGroupLabel = computed(() =>
  quickGroup.value ? groupLabel(quickGroup.value, t) : t('list.selectGroup')
)

const groupMenuItems = computed(() =>
  sortGroupsByLabel(list.groups.value, t, settings.language).map(group => ({
    label: groupLabel(group, t),
    icon: 'i-lucide-tag',
    onSelect: () => {
      quickGroupId.value = group.id

      if (pendingGroupSelection.value) {
        const text = quickText.value.trim()
        pendingGroupSelection.value = false
        if (text) {
          void addQuickItem(text, group.id).then(() => focusQuickInputSoon())
        }
        return
      }

      focusQuickInputSoon()
    }
  }))
)

const suggestions = computed(() => grocerySuggestions(quickText.value))
const showSuggestions = computed(
  () => quickInputFocused.value && suggestions.value.length > 0
)

watch(
  () => list.groups.value.map(group => group.id),
  ids => {
    if (quickGroupId.value && !ids.includes(quickGroupId.value)) {
      quickGroupId.value = null
    }
  }
)

onBeforeUnmount(() => {
  if (quickBlurTimer) clearTimeout(quickBlurTimer)
  if (promptTimer) clearTimeout(promptTimer)
})

function onQuickFocus() {
  if (quickBlurTimer) clearTimeout(quickBlurTimer)
  quickInputFocused.value = true
}

function onQuickBlur() {
  quickBlurTimer = setTimeout(() => {
    quickInputFocused.value = false
  }, 180)
}

function preventMenuAutoFocus(event: Event) {
  event.preventDefault()
}

function focusQuickInputSoon(delay = 60) {
  window.setTimeout(() => quickInput.value?.focus({ preventScroll: true }), delay)
}

function onGroupMenuOpenChange(open: boolean) {
  groupMenuOpen.value = open
  if (promptTimer) clearTimeout(promptTimer)

  if (!open && pendingGroupSelection.value) {
    // Give a selecting menu item a chance to run before treating the close as cancel.
    promptTimer = setTimeout(() => {
      if (!pendingGroupSelection.value) return
      pendingGroupSelection.value = false
      quickInput.value?.focus({ preventScroll: true })
    }, 120)
  }
}

async function selectSuggestion(suggestion: GroceryItem) {
  if (quickBlurTimer) clearTimeout(quickBlurTimer)

  const groupId =
    defaultGroupId(suggestion.group) ??
    quickGroupId.value ??
    list.groups.value[0]?.id ??
    null

  await addQuickItem(suggestion.name, groupId)
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

async function focusItem(id: string) {
  await nextTick()
  await nextTick()

  const element = document.querySelector<HTMLInputElement>(
    `[data-item-input="${id}"]`
  )
  if (!element) return

  element.focus({ preventScroll: true })
  element.scrollIntoView({
    block: 'center',
    behavior: prefersReducedMotion() ? 'auto' : 'smooth'
  })

  const end = element.value.length
  element.setSelectionRange(end, end)
}

function onToggle(item: Item, value: boolean) {
  if (leavingIds.value.includes(item.id)) return

  leavingIds.value = [...leavingIds.value, item.id]
  const delay = prefersReducedMotion() ? 0 : 285

  window.setTimeout(() => {
    list.setPurchased(item.id, value)
    leavingIds.value = leavingIds.value.filter(id => id !== item.id)

    show({
      message: value ? t('list.movedToPurchased') : t('list.movedToPurchase'),
      icon: value ? 'i-lucide-shopping-bag' : 'i-lucide-list-todo',
      actionLabel: t('common.undo'),
      onAction: () => list.setPurchased(item.id, !value),
      duration: 3600
    })
  }, delay)
}

function onRemove(item: Item) {
  const removed = list.removeItem(item.id)
  if (!removed) return

  show({
    message: t('list.itemRemoved'),
    icon: 'i-lucide-trash',
    actionLabel: t('common.undo'),
    onAction: () => list.restoreItem(removed)
  })
}

async function addAfter(item: Item) {
  const created = list.addItem({
    groupId: item.groupId,
    purchased: item.purchased,
    after: item
  })
  await focusItem(created.id)
}

function onUpdateText(item: Item, value: string) {
  list.updateText(item.id, value)
}

function onUpdateQuantity(item: Item, value: number) {
  list.updateQuantity(item.id, value)
}

function onMoveToGroup(item: Item, groupId: string) {
  const group = list.getGroup(groupId)
  if (!group) return

  list.moveToGroup(item.id, groupId)
  show({
    message: t('list.movedToGroup', { group: groupLabel(group, t) }),
    icon: 'i-lucide-tag'
  })
}

async function addFirst() {
  const groupId = list.groups.value[0]?.id ?? null
  const created = list.addItem({ groupId, purchased: false })
  await focusItem(created.id)
}

function defaultGroupId(key: DefaultGroupKey): string | null {
  return list.groups.value.find(group => group.defaultKey === key)?.id ?? null
}

async function addQuickItem(text: string, groupId: string | null) {
  list.addItem({ groupId, purchased: false, text })
  quickText.value = ''
  quickGroupId.value = null
  pendingGroupSelection.value = false

  await nextTick()
  quickInput.value?.focus({ preventScroll: true })
}

async function quickAdd() {
  const text = quickText.value.trim()
  if (!text) {
    quickInput.value?.focus({ preventScroll: true })
    return
  }

  if (!quickGroupId.value && groupMenuItems.value.length > 0) {
    if (quickBlurTimer) clearTimeout(quickBlurTimer)
    if (promptTimer) clearTimeout(promptTimer)
    quickInputFocused.value = false
    pendingGroupSelection.value = true
    groupMenuOpen.value = true
    return
  }

  const groupId = quickGroupId.value ?? list.groups.value[0]?.id ?? null
  await addQuickItem(text, groupId)
}

async function loadSample() {
  const sample = [
    { text: t('sample.tomatoes'), quantity: 3, group: 'produce' as const },
    { text: t('sample.bananas'), quantity: 6, group: 'produce' as const },
    { text: t('sample.milk'), quantity: 2, group: 'dairy' as const },
    { text: t('sample.bread'), quantity: 1, group: 'bakery' as const },
    { text: t('sample.dishSoap'), quantity: 1, group: 'cleaning' as const }
  ]

  let firstId: string | null = null
  for (const entry of sample) {
    const item = list.addItem({
      groupId: defaultGroupId(entry.group) ?? list.groups.value[0]?.id ?? null,
      purchased: false,
      text: entry.text,
      quantity: entry.quantity
    })
    firstId ??= item.id
  }

  if (firstId) await focusItem(firstId)
}

function onSort(payload: Parameters<typeof list.applySort>[0]) {
  const movedBetweenGroups = payload.sourceGroupId !== payload.targetGroupId
  list.applySort(payload)

  if (movedBetweenGroups) {
    const sourceKey = payload.sourceGroupId ?? 'ungrouped'
    const targetKey = payload.targetGroupId ?? 'ungrouped'
    groupRevisions.value = {
      ...groupRevisions.value,
      [sourceKey]: revisionFor(sourceKey) + 1,
      [targetKey]: revisionFor(targetKey) + 1
    }
  }
}
</script>

<template>
  <div class="flex min-h-full flex-col px-4 pb-6 pt-3">
    <template v-if="sections.length > 0">
      <GroupSection
        v-for="section in sections"
        :key="`${section.key}:${revisionFor(section.key)}`"
        :section="section"
        :tab="props.mode"
        :show-quantities="settings.showQuantities"
        :leaving-ids="leavingIds"
        @toggle="onToggle"
        @add-after="addAfter"
        @remove="onRemove"
        @update-text="onUpdateText"
        @update-quantity="onUpdateQuantity"
        @move-to-group="onMoveToGroup"
        @sorted="onSort"
      />
    </template>

    <template v-else-if="isPurchasedView">
      <EmptyState
        class="my-auto"
        icon="i-lucide-shopping-bag"
        :title="t('list.emptyPurchasedTitle')"
        :body="t('list.emptyPurchasedBody')"
      />
    </template>

    <template v-else-if="totalItems === 0">
      <EmptyState
        class="my-auto"
        icon="i-lucide-shopping-basket"
        :title="t('list.emptyTitle')"
        :body="t('list.emptyBody')"
      >
        <UButton
          icon="i-lucide-plus"
          size="md"
          class="rounded-full px-5 font-bold"
          @click="addFirst"
        >
          {{ t('list.emptyAction') }}
        </UButton>
        <UButton
          variant="ghost"
          color="neutral"
          size="xs"
          icon="i-lucide-sparkles"
          class="font-semibold text-muted"
          @click="loadSample"
        >
          {{ t('list.sampleAction') }}
        </UButton>
      </EmptyState>
    </template>

    <template v-else>
      <EmptyState
        class="my-auto"
        icon="i-lucide-check-check"
        tone="success"
        :title="t('list.allDoneTitle')"
        :body="t('list.allDoneBody')"
      />
    </template>

    <div
      v-if="!isPurchasedView && totalItems > 0"
      class="quick-add-dock sticky bottom-0 z-20 -mx-4 mt-auto px-4 pb-3 pt-8"
    >
      <form
        class="surface-card relative flex items-center gap-1 rounded-[1.2rem] p-1.5 pl-2"
        @submit.prevent="quickAdd"
      >
        <div
          v-if="showSuggestions"
          id="grocery-suggestions"
          class="absolute inset-x-0 bottom-full z-30 mb-2 max-h-64 overflow-y-auto rounded-[1.2rem] border border-default bg-elevated p-1 shadow-[0_18px_45px_-20px_rgba(0,0,0,0.55)]"
          role="listbox"
          :aria-label="t('list.itemPlaceholder')"
        >
          <button
            v-for="suggestion in suggestions"
            :key="suggestion.name"
            type="button"
            role="option"
            :aria-selected="false"
            class="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left transition hover:bg-muted active:bg-accented"
            @mousedown.prevent
            @click="selectSuggestion(suggestion)"
          >
            <span
              class="size-2 shrink-0 rounded-full"
              :style="{ backgroundColor: DEFAULT_GROUP_COLORS[suggestion.group] }"
            />
            <span class="min-w-0 flex-1 truncate text-sm font-bold text-default">
              {{ suggestion.name }}
            </span>
            <span class="max-w-32 shrink-0 truncate text-[10px] font-bold text-muted">
              {{ groupLabel({ defaultKey: suggestion.group }, t) }}
            </span>
          </button>
        </div>

        <UDropdownMenu
          v-if="groupMenuItems.length > 0"
          :open="groupMenuOpen"
          :items="groupMenuItems"
          :content="{ align: 'start', side: 'top', onCloseAutoFocus: preventMenuAutoFocus }"
          :ui="{ content: 'w-56' }"
          @update:open="onGroupMenuOpenChange"
        >
          <button
            type="button"
            class="flex max-w-28 shrink-0 items-center gap-1.5 rounded-xl px-2 py-2 text-xs font-extrabold transition hover:bg-muted"
            :class="quickGroup ? 'text-toned' : 'text-dimmed'"
            :aria-label="quickGroup ? `${t('list.group')}: ${quickGroupLabel}` : t('list.selectGroup')"
          >
            <span
              class="size-2 shrink-0 rounded-full"
              :style="{ backgroundColor: quickGroup?.color ?? 'var(--ui-text-dimmed)' }"
            />
            <span class="truncate">{{ quickGroupLabel }}</span>
            <UIcon name="i-lucide-chevron-down" class="size-3 shrink-0 opacity-70" />
          </button>
        </UDropdownMenu>

        <input
          ref="quickInput"
          v-model="quickText"
          type="text"
          enterkeyhint="done"
          autocomplete="off"
          autocapitalize="sentences"
          maxlength="120"
          class="min-w-0 flex-1 bg-transparent px-1.5 py-2 text-base font-semibold text-default outline-none placeholder:font-medium"
          :placeholder="t('list.addPlaceholder')"
          :aria-label="t('list.addPlaceholder')"
          role="combobox"
          aria-autocomplete="list"
          :aria-controls="showSuggestions ? 'grocery-suggestions' : undefined"
          :aria-expanded="showSuggestions"
          @focus="onQuickFocus"
          @blur="onQuickBlur"
        />

        <UButton
          type="submit"
          icon="i-lucide-plus"
          size="sm"
          square
          :aria-label="t('common.add')"
          class="shrink-0 rounded-xl"
        />
      </form>
    </div>
  </div>
</template>

<style scoped>
.quick-add-dock {
  background: linear-gradient(
    to top,
    var(--app-shell) 52%,
    color-mix(in oklab, var(--app-shell) 88%, transparent) 76%,
    transparent 100%
  );
}
</style>
