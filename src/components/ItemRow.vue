<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { MAX_QUANTITY, MIN_QUANTITY, clampQuantity, parseQuantityInput } from '@/utils/quantity'
import type { GroupOption, Item } from '@/types'

const props = defineProps<{
  item: Item
  leaving: boolean
  showQuantity: boolean
  groupOptions: GroupOption[]
  currentGroupId: string | null
  groupColor: string
}>()

const emit = defineEmits<{
  toggle: [value: boolean]
  'add-after': []
  remove: []
  'update-text': [value: string]
  'update-quantity': [value: number]
  'move-to-group': [groupId: string]
}>()

const { t } = useI18n()

const groupMenuItems = computed(() =>
  props.groupOptions.map(group => ({
    label: `${group.label}${group.id === props.currentGroupId ? '  ✓' : ''}`,
    icon: 'i-lucide-tag',
    onSelect: () => {
      if (group.id !== props.currentGroupId) {
        emit('move-to-group', group.id)
      }
    }
  }))
)

const currentGroupLabel = computed(
  () =>
    props.groupOptions.find(group => group.id === props.currentGroupId)?.label ??
    t('groups.ungrouped')
)

const checked = ref(props.item.purchased)
const quantityText = ref(String(props.item.quantity))
const quantityInput = ref<HTMLInputElement | null>(null)

watch(
  () => [props.item.purchased, props.leaving] as const,
  ([purchased, leaving]) => {
    if (!leaving) checked.value = purchased
  }
)

watch(
  () => props.item.quantity,
  value => {
    if (document.activeElement !== quantityInput.value) {
      quantityText.value = String(value)
    }
  }
)

function onToggle(value: boolean | 'indeterminate') {
  if (props.leaving) {
    checked.value = props.item.purchased
    return
  }

  const next = value === true
  checked.value = next
  emit('toggle', next)
}

function onTextInput(event: Event) {
  emit('update-text', (event.target as HTMLInputElement).value)
}

function onTextEnter(event: KeyboardEvent) {
  if (event.isComposing) return
  emit('add-after')
}

function commitQuantity() {
  const value = parseQuantityInput(quantityText.value)
  quantityText.value = String(value)
  emit('update-quantity', value)
}

function stepQuantity(delta: number) {
  const current = parseQuantityInput(quantityText.value, props.item.quantity)
  const value = clampQuantity(current + delta)
  quantityText.value = String(value)
  emit('update-quantity', value)
}

function focusQuantity() {
  nextTick(() => {
    quantityInput.value?.select()
  })
}

function onQuantityEnter() {
  commitQuantity()
  quantityInput.value?.blur()
}
</script>

<template>
  <div class="item-row flex items-center gap-1 rounded-2xl px-1 py-0.5 sm:gap-1.5">
    <UCheckbox
      :model-value="checked"
      :disabled="leaving"
      size="lg"
      color="primary"
      :aria-label="t('list.toggle', { name: item.text || t('list.itemPlaceholder') })"
      class="shrink-0"
      @update:model-value="onToggle"
    />

    <input
      :value="item.text"
      type="text"
      enterkeyhint="next"
      autocomplete="off"
      autocapitalize="sentences"
      maxlength="120"
      class="item-input min-w-0 flex-1 rounded-lg bg-transparent px-1.5 py-2 text-base font-semibold outline-none placeholder:font-medium"
      :class="item.purchased ? 'text-muted line-through decoration-1 focus:no-underline' : 'text-default'"
      :placeholder="t('list.itemPlaceholder')"
      :aria-label="t('list.itemPlaceholder')"
      :data-item-input="item.id"
      @input="onTextInput"
      @keydown.enter.prevent="onTextEnter($event)"
    />

    <UDropdownMenu
      v-if="groupMenuItems.length > 0"
      :items="groupMenuItems"
      :content="{ side: 'bottom', align: 'center' }"
      :ui="{ content: 'w-56' }"
    >
      <button
        type="button"
        class="group-picker flex shrink-0 items-center gap-0.5 rounded-lg px-1 py-1.5 text-muted transition hover:bg-muted hover:text-toned"
        :aria-label="`${t('list.group')}: ${currentGroupLabel}`"
        :title="`${t('list.group')}: ${currentGroupLabel}`"
      >
        <span
          class="size-2 rounded-full"
          :style="{ backgroundColor: groupColor }"
        />
        <UIcon name="i-lucide-chevron-down" class="size-2.5 opacity-50" />
      </button>
    </UDropdownMenu>

    <div
      v-if="showQuantity"
      class="flex shrink-0 items-center rounded-full border border-default bg-muted/60 p-0.5"
    >
      <button
        type="button"
        class="flex size-6 items-center justify-center rounded-full text-muted transition hover:bg-elevated hover:text-default disabled:opacity-35"
        :disabled="item.quantity <= MIN_QUANTITY"
        :aria-label="t('list.decrease')"
        @click="stepQuantity(-1)"
      >
        <UIcon name="i-lucide-minus" class="size-3.5" />
      </button>

      <input
        ref="quantityInput"
        v-model="quantityText"
        type="number"
        inputmode="numeric"
        :min="MIN_QUANTITY"
        :max="MAX_QUANTITY"
        class="no-number-spinners w-8 bg-transparent text-center text-[13px] font-extrabold tabular-nums text-toned outline-none"
        :aria-label="t('list.quantity')"
        @focus="focusQuantity"
        @blur="commitQuantity"
        @keydown.enter.prevent="onQuantityEnter"
      />

      <button
        type="button"
        class="flex size-6 items-center justify-center rounded-full text-muted transition hover:bg-elevated hover:text-default disabled:opacity-35"
        :disabled="item.quantity >= MAX_QUANTITY"
        :aria-label="t('list.increase')"
        @click="stepQuantity(1)"
      >
        <UIcon name="i-lucide-plus" class="size-3.5" />
      </button>
    </div>

    <UButton
      variant="ghost"
      color="neutral"
      size="xs"
      icon="i-lucide-x"
      square
      class="shrink-0 text-dimmed hover:text-error"
      :aria-label="t('list.remove')"
      :disabled="leaving"
      @click="emit('remove')"
    />
  </div>
</template>
