<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { de as uiDe, en as uiEn, es as uiEs, fr as uiFr } from '@nuxt/ui/locale'
import { isNativePlatform } from '@/composables/useNativePlatform'
import { usePwaInstall } from '@/composables/usePwaInstall'
import { useSettings } from '@/composables/useSettings'
import { useShoppingList } from '@/composables/useShoppingList'
import { useSnackbar } from '@/composables/useSnackbar'
import type { TabId } from '@/types'
import AddItemModal from './components/AddItemModal.vue'
import AppHeader from './components/AppHeader.vue'
import AppSnackbar from './components/AppSnackbar.vue'
import BottomNav from './components/BottomNav.vue'
import SettingsView from './components/SettingsView.vue'
import ShoppingListView from './components/ShoppingListView.vue'

const { t, locale } = useI18n()
const { settings } = useSettings()
const list = useShoppingList()
const { snackbar, show, hide: hideSnackbar } = useSnackbar()

// Capture the install prompt as early as possible.
usePwaInstall()

const tab = ref<TabId>('purchase')
const addOpen = ref(false)
const clearOpen = ref(false)
const scrollArea = ref<HTMLElement | null>(null)
let backListener: { remove: () => Promise<void> } | null = null

onMounted(async () => {
  if (!isNativePlatform()) return

  const { App: NativeApp } = await import('@capacitor/app')
  backListener = await NativeApp.addListener('backButton', ({ canGoBack }) => {
    if (snackbar.open) {
      hideSnackbar()
      return
    }

    if (addOpen.value) {
      addOpen.value = false
      return
    }

    if (clearOpen.value) {
      clearOpen.value = false
      return
    }

    if (tab.value !== 'purchase') {
      tab.value = 'purchase'
      return
    }

    if (canGoBack) {
      window.history.back()
    } else {
      void NativeApp.exitApp()
    }
  })
})

onBeforeUnmount(() => {
  void backListener?.remove()
})

const uiLocales = { en: uiEn, fr: uiFr, de: uiDe, es: uiEs }
const uiLocale = computed(() => uiLocales[settings.language])

const remaining = computed(
  () => list.items.value.filter(item => !item.purchased).length
)
const purchased = computed(
  () => list.items.value.filter(item => item.purchased).length
)

watch(
  () => settings.language,
  language => {
    locale.value = language
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language
      const appName = t('app.name')
      const tagline = t('app.tagline')
      document.title = `${appName} — ${tagline}`
    }
  },
  { immediate: true }
)

watch(tab, async () => {
  await nextTick()
  scrollArea.value?.scrollTo({ top: 0, behavior: 'auto' })
})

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
  <UApp :toaster="null" :locale="uiLocale">
    <div class="app-frame">
      <div class="app-shell">
        <AppHeader>
          <template #actions>
            <UButton
              v-if="tab === 'purchase'"
              variant="soft"
              color="primary"
              size="sm"
              icon="i-lucide-plus"
              square
              class="rounded-xl"
              :aria-label="t('list.addTitle')"
              :title="t('list.addTitle')"
              @click="addOpen = true"
            />
            <UButton
              v-if="tab === 'purchased' && purchased > 0"
              variant="soft"
              color="neutral"
              size="sm"
              icon="i-lucide-trash"
              square
              class="rounded-xl"
              :aria-label="t('list.clearPurchased')"
              :title="t('list.clearPurchased')"
              @click="clearOpen = true"
            />
          </template>
        </AppHeader>

        <main ref="scrollArea" class="scroll-area relative flex-1 overflow-y-auto">
          <Transition name="view" mode="out-in">
            <ShoppingListView
              v-if="tab === 'purchase'"
              key="purchase"
              mode="purchase"
            />
            <ShoppingListView
              v-else-if="tab === 'purchased'"
              key="purchased"
              mode="purchased"
            />
            <SettingsView v-else key="settings" />
          </Transition>
        </main>

        <AppSnackbar />

        <AddItemModal v-model:open="addOpen" />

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

        <BottomNav
          :active="tab"
          :remaining="remaining"
          :purchased="purchased"
          @update:active="tab = $event"
        />
      </div>
    </div>
  </UApp>
</template>
