<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useShoppingList } from '@/composables/useShoppingList'
import { useSnackbar } from '@/composables/useSnackbar'
import { useSettings } from '@/composables/useSettings'
import { groupLabel } from '@/i18n/groupLabel'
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
const sections = computed(() => list.sectionsFor(isPurchasedView.value))
const totalItems = computed(() => list.items.value.length)
const purchasedCount = computed(
  () => list.items.value.filter(item => item.purchased).length
)
const remainingCount = computed(() => totalItems.value - purchasedCount.value)
const progress = computed(() =>
  totalItems.value > 0 ? Math.round((purchasedCount.value / totalItems.value) * 100) : 0
)

const title = computed(() =>
  isPurchasedView.value ? t('list.purchasedTitle') : t('list.purchaseTitle')
)

const countLine = computed(() =>
  isPurchasedView.value
    ? t('list.purchasedCount', { count: purchasedCount.value }, purchasedCount.value)
    : t('list.remaining', { count: remainingCount.value }, remainingCount.value)
)

const leavingIds = ref<string[]>([])
const clearOpen = ref(false)
const quickText = ref('')
const quickInput = ref<HTMLInputElement | null>(null)
const quickGroupId = ref<string | null>(null)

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
  quickGroup.value ? groupLabel(quickGroup.value, t) : t('groups.ungrouped')
)

const groupMenuItems = computed(() =>
  list.groups.value.map(group => ({
    label: groupLabel(group, t),
    icon: 'i-lucide-tag',
    onSelect: () => {
      quickGroupId.value = group.id
      nextTick(() => quickInput.value?.focus())
    }
  }))
)

watch(
  () => list.groups.value.map(group => group.id),
  ids => {
    if (!quickGroupId.value || !ids.includes(quickGroupId.value)) {
      quickGroupId.value = ids[0] ?? null
    }
  },
  { immediate: true }
)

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

async function quickAdd() {
  const groupId = quickGroupId.value ?? list.groups.value[0]?.id ?? null
  const created = list.addItem({
    groupId,
    purchased: false,
    text: quickText.value.trim()
  })
  quickText.value = ''
  await focusItem(created.id)
}

function groupIdFor(key: DefaultGroupKey): string | null {
  return (
    list.groups.value.find(group => group.defaultKey === key)?.id ??
    list.groups.value[0]?.id ??
    null
  )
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
      groupId: groupIdFor(entry.group),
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

function clearPurchased() {
  const removed = list.clearPurchased()
  clearOpen.value = false

  show({
    message: t('list.cleared'),
    icon: 'i-lucide-check-check',
    actionLabel: t('common.undo'),
    onAction: () => list.restoreItems(removed),
    duration: 4500
  })
}

</script>

<template>
  <div class="flex min-h-full flex-col px-4 pb-6">
    <header class="px-1 pb-4 pt-3">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <h1 class="truncate text-[1.75rem] font-extrabold leading-tight tracking-tight text-highlighted">
            {{ title }}
          </h1>
          <p class="mt-0.5 text-sm font-semibold text-muted">
            {{ countLine }}
          </p>
        </div>

        <UButton
          v-if="isPurchasedView && purchasedCount > 0"
          variant="soft"
          color="neutral"
          size="sm"
          icon="i-lucide-trash"
          class="mt-1 shrink-0"
          :aria-label="t('list.clearPurchased')"
          @click="clearOpen = true"
        >
          <span class="hidden sm:inline">{{ t('list.clearPurchased') }}</span>
        </UButton>
      </div>

      <div v-if="totalItems > 0" class="mt-4 flex items-center gap-3">
        <div class="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            class="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
            :style="{ width: `${progress}%` }"
          />
        </div>
        <span class="shrink-0 text-[11px] font-extrabold tabular-nums text-muted">
          {{ t('list.summary', { purchased: purchasedCount, total: totalItems }) }}
        </span>
      </div>
    </header>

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
        icon="i-lucide-shopping-bag"
        :title="t('list.emptyPurchasedTitle')"
        :body="t('list.emptyPurchasedBody')"
      />
    </template>

    <template v-else-if="totalItems === 0">
      <EmptyState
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
        class="surface-card flex items-center gap-1 rounded-[1.2rem] p-1.5 pl-2"
        @submit.prevent="quickAdd"
      >
        <UDropdownMenu
          v-if="groupMenuItems.length > 0"
          :items="groupMenuItems"
          :content="{ align: 'start', side: 'top' }"
          :ui="{ content: 'w-56' }"
        >
          <button
            type="button"
            class="flex max-w-28 shrink-0 items-center gap-1.5 rounded-xl px-2 py-2 text-xs font-extrabold text-toned transition hover:bg-muted"
            :aria-label="`${t('list.group')}: ${quickGroupLabel}`"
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

    <UModal
      v-model:open="clearOpen"
      :title="t('list.clearTitle')"
      :description="t('list.clearBody')"
    >
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton color="neutral" variant="ghost" @click="clearOpen = false">
            {{ t('common.cancel') }}
          </UButton>
          <UButton color="error" icon="i-lucide-trash" @click="clearPurchased">
            {{ t('list.clearConfirm') }}
          </UButton>
        </div>
      </template>
    </UModal>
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
