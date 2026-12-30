<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { DEFAULT_GROUP_COLORS } from '@/config'
import { useShoppingList } from '@/composables/useShoppingList'
import { useSettings } from '@/composables/useSettings'
import { grocerySuggestions } from '@/data/groceries'
import type { GroceryItem } from '@/data/groceries'
import { groupLabel, sortGroupsByLabel } from '@/i18n/groupLabel'
import { MAX_QUANTITY, MIN_QUANTITY, clampQuantity, parseQuantityInput } from '@/utils/quantity'
import type { Group } from '@/types'

const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()
const list = useShoppingList()
const { settings } = useSettings()

const text = ref('')
const textInput = ref<HTMLInputElement | null>(null)
const quantityInput = ref<HTMLInputElement | null>(null)
const quantityText = ref('1')
const groupId = ref<string | null>(null)
const textFocused = ref(false)
const groupMenuOpen = ref(false)
const pendingSubmit = ref<'close' | 'continue' | null>(null)
let blurTimer: number | undefined
let focusTimer: number | undefined
let menuTimer: number | undefined

const selectedGroup = computed<Group | null>(
  () => list.getGroup(groupId.value) ?? null
)

const selectedGroupLabel = computed(() =>
  selectedGroup.value ? groupLabel(selectedGroup.value, t) : t('list.selectGroup')
)

const suggestions = computed(() => grocerySuggestions(text.value))
const showSuggestions = computed(
  () => textFocused.value && suggestions.value.length > 0
)

const groupMenuItems = computed(() =>
  sortGroupsByLabel(list.groups.value, t, settings.language).map(group => ({
    label: groupLabel(group, t),
    icon: 'i-lucide-tag',
    onSelect: () => selectGroup(group.id)
  }))
)

watch(
  () => list.groups.value.map(group => group.id),
  ids => {
    if (groupId.value && !ids.includes(groupId.value)) {
      groupId.value = null
    }
  }
)

watch(open, isOpen => {
  clearTimers()
  if (isOpen) {
    updateViewportHeight()
    window.addEventListener('resize', updateViewportHeight)
    window.visualViewport?.addEventListener('resize', updateViewportHeight)
    resetForm()
    focusTimer = window.setTimeout(() => focusTextInput(), 80)
  } else {
    removeViewportListeners()
    pendingSubmit.value = null
    groupMenuOpen.value = false
    textFocused.value = false
  }
})

onBeforeUnmount(() => {
  clearTimers()
  removeViewportListeners()
  document.documentElement.style.removeProperty('--add-modal-max-height')
})

function updateViewportHeight() {
  const height = window.visualViewport?.height ?? window.innerHeight
  document.documentElement.style.setProperty(
    '--add-modal-max-height',
    `calc(${height}px - 2rem - env(safe-area-inset-top))`
  )
}

function removeViewportListeners() {
  window.removeEventListener('resize', updateViewportHeight)
  window.visualViewport?.removeEventListener('resize', updateViewportHeight)
}

function clearTimers() {
  if (blurTimer) window.clearTimeout(blurTimer)
  if (focusTimer) window.clearTimeout(focusTimer)
  if (menuTimer) window.clearTimeout(menuTimer)
}

function resetForm() {
  text.value = ''
  quantityText.value = '1'
  groupId.value = null
  textFocused.value = false
  groupMenuOpen.value = false
  pendingSubmit.value = null
}

function focusTextInput() {
  textInput.value?.focus({ preventScroll: true })
}

function onTextFocus() {
  if (blurTimer) window.clearTimeout(blurTimer)
  textFocused.value = true
}

function onTextBlur() {
  blurTimer = window.setTimeout(() => {
    textFocused.value = false
  }, 160)
}

function onTextInput() {
  pendingSubmit.value = null
}

function selectSuggestion(suggestion: GroceryItem) {
  if (blurTimer) window.clearTimeout(blurTimer)
  text.value = suggestion.name
  groupId.value =
    list.defaultGroupId(suggestion.group) ??
    groupId.value ??
    list.groups.value[0]?.id ??
    null
  textFocused.value = false
  pendingSubmit.value = null

  nextTick(() => {
    quantityInput.value?.focus({ preventScroll: true })
    quantityInput.value?.select()
  })
}

function preventMenuAutoFocus(event: Event) {
  event.preventDefault()
}

function selectGroup(id: string) {
  groupId.value = id
  const mode = pendingSubmit.value
  if (!mode) return

  pendingSubmit.value = null
  addItem(mode, id)
}

function onGroupMenuOpenChange(isOpen: boolean) {
  groupMenuOpen.value = isOpen
  if (menuTimer) window.clearTimeout(menuTimer)

  if (!isOpen && pendingSubmit.value) {
    // Give the selecting item a chance to run before treating this as a cancel.
    menuTimer = window.setTimeout(() => {
      pendingSubmit.value = null
    }, 120)
  }
}

function parseQuantity(): number {
  return parseQuantityInput(quantityText.value)
}

function stepQuantity(delta: number) {
  const value = clampQuantity(parseQuantity() + delta)
  quantityText.value = String(value)
}

function focusQuantity() {
  nextTick(() => quantityInput.value?.select())
}

function commitQuantity() {
  quantityText.value = String(parseQuantity())
}

function submit(mode: 'close' | 'continue') {
  if (!text.value.trim()) {
    focusTextInput()
    return
  }

  if (!groupId.value && groupMenuItems.value.length > 0) {
    if (blurTimer) window.clearTimeout(blurTimer)
    if (menuTimer) window.clearTimeout(menuTimer)
    textFocused.value = false
    pendingSubmit.value = mode
    groupMenuOpen.value = true
    return
  }

  addItem(mode, groupId.value ?? list.groups.value[0]?.id ?? null)
}

function addItem(mode: 'close' | 'continue', targetGroupId: string | null) {
  const cleanText = text.value.trim()
  if (!cleanText) return

  list.addItem({
    groupId: targetGroupId,
    purchased: false,
    text: cleanText,
    quantity: parseQuantity()
  })

  if (mode === 'close') {
    open.value = false
    return
  }

  resetForm()
  focusTimer = window.setTimeout(() => focusTextInput(), 40)
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="t('list.addTitle')"
    :ui="{
      content:
        'top-[calc(env(safe-area-inset-top)+0.75rem)] translate-y-0 max-h-[var(--add-modal-max-height)] sm:max-w-sm rounded-[1.4rem]'
    }"
  >
    <template #body>
      <form id="add-item-form" class="space-y-4" @submit.prevent="submit('close')">
        <div>
          <label
            for="add-item-text"
            class="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-muted"
          >
            {{ t('list.itemPlaceholder') }}
          </label>
          <input
            id="add-item-text"
            ref="textInput"
            v-model="text"
            type="text"
            enterkeyhint="done"
            autocomplete="off"
            autocapitalize="sentences"
            maxlength="120"
            class="w-full rounded-xl border border-default bg-muted/40 px-3 py-2.5 text-base font-semibold text-default outline-none transition placeholder:font-medium placeholder:text-dimmed focus:border-primary"
            :placeholder="t('list.addPlaceholder')"
            role="combobox"
            aria-autocomplete="list"
            :aria-controls="showSuggestions ? 'add-item-suggestions' : undefined"
            :aria-expanded="showSuggestions"
            @focus="onTextFocus"
            @blur="onTextBlur"
            @input="onTextInput"
          />

          <div
            v-if="showSuggestions"
            id="add-item-suggestions"
            class="mt-1.5 max-h-48 overflow-y-auto rounded-xl border border-default bg-elevated p-1 shadow-[0_12px_30px_-18px_rgba(0,0,0,0.45)]"
            role="listbox"
            :aria-label="t('list.itemPlaceholder')"
          >
            <button
              v-for="suggestion in suggestions"
              :key="suggestion.name"
              type="button"
              role="option"
              :aria-selected="false"
              class="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition hover:bg-muted active:bg-accented"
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
        </div>

        <div class="grid grid-cols-2 items-end gap-3">
          <div class="min-w-0">
            <span
              class="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-muted"
            >
              {{ t('list.selectGroup') }}
            </span>
            <UDropdownMenu
              v-if="groupMenuItems.length > 0"
              :open="groupMenuOpen"
              :items="groupMenuItems"
              :content="{ align: 'start', side: 'bottom', onCloseAutoFocus: preventMenuAutoFocus }"
              :ui="{ content: 'w-56' }"
              @update:open="onGroupMenuOpenChange"
            >
              <button
                type="button"
                class="flex w-full items-center gap-1.5 rounded-xl border border-default bg-muted/40 px-2.5 py-2.5 text-sm font-extrabold transition hover:bg-muted"
                :class="selectedGroup ? 'text-toned' : 'text-dimmed'"
                :aria-label="selectedGroup ? `${t('list.selectGroup')}: ${selectedGroupLabel}` : t('list.selectGroup')"
              >
                <span
                  class="size-2 shrink-0 rounded-full"
                  :style="{ backgroundColor: selectedGroup?.color ?? 'var(--ui-text-dimmed)' }"
                />
                <span class="min-w-0 flex-1 truncate text-left">{{ selectedGroupLabel }}</span>
                <UIcon name="i-lucide-chevron-down" class="size-3.5 shrink-0 opacity-70" />
              </button>
            </UDropdownMenu>
          </div>

          <div class="min-w-0">
            <label
              for="add-item-quantity"
              class="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-muted"
            >
              {{ t('list.quantity') }}
            </label>
            <div
              class="flex items-center justify-between rounded-xl border border-default bg-muted/40 p-1"
            >
              <button
                type="button"
                class="flex size-7 items-center justify-center rounded-lg text-muted transition hover:bg-elevated hover:text-default disabled:opacity-35"
                :disabled="parseQuantity() <= MIN_QUANTITY"
                :aria-label="t('list.decrease')"
                @click="stepQuantity(-1)"
              >
                <UIcon name="i-lucide-minus" class="size-3.5" />
              </button>

              <input
                id="add-item-quantity"
                ref="quantityInput"
                v-model="quantityText"
                type="number"
                inputmode="numeric"
                :min="MIN_QUANTITY"
                :max="MAX_QUANTITY"
                class="no-number-spinners w-10 bg-transparent text-center text-sm font-extrabold tabular-nums text-toned outline-none"
                :aria-label="t('list.quantity')"
                @focus="focusQuantity"
                @blur="commitQuantity"
              />

              <button
                type="button"
                class="flex size-7 items-center justify-center rounded-lg text-muted transition hover:bg-elevated hover:text-default disabled:opacity-35"
                :disabled="parseQuantity() >= MAX_QUANTITY"
                :aria-label="t('list.increase')"
                @click="stepQuantity(1)"
              >
                <UIcon name="i-lucide-plus" class="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </form>
    </template>

    <template #footer>
      <div class="flex w-full gap-2">
        <UButton
          color="neutral"
          variant="soft"
          class="flex-1 justify-center sm:flex-none"
          @click="submit('continue')"
        >
          {{ t('list.addAndContinue') }}
        </UButton>
        <UButton
          type="submit"
          form="add-item-form"
          icon="i-lucide-plus"
          class="flex-1 justify-center sm:flex-none"
        >
          {{ t('list.addAndClose') }}
        </UButton>
      </div>
    </template>
  </UModal>
</template>
