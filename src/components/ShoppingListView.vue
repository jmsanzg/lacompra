<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useShoppingList } from '@/composables/useShoppingList'
import { useSnackbar } from '@/composables/useSnackbar'
import { useSettings } from '@/composables/useSettings'
import { groupLabel, sortGroupsByLabel } from '@/i18n/groupLabel'
import type { Item } from '@/types'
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
      groupId: list.defaultGroupId(entry.group) ?? list.groups.value[0]?.id ?? null,
      purchased: false,
      text: entry.text,
      quantity: entry.quantity
    })
    firstId ??= item.id
  }

  if (firstId) await focusItem(firstId)
}
</script>

<template>
  <div class="flex min-h-full flex-col px-4 pb-6 pt-3">
    <template v-if="sections.length > 0">
      <GroupSection
        v-for="section in sections"
        :key="section.key"
        :section="section"
        :show-quantities="settings.showQuantities"
        :leaving-ids="leavingIds"
        @toggle="onToggle"
        @add-after="addAfter"
        @remove="onRemove"
        @update-text="onUpdateText"
        @update-quantity="onUpdateQuantity"
        @move-to-group="onMoveToGroup"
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
  </div>
</template>

