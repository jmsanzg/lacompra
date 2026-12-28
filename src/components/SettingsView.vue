<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { LANGUAGES, THEMES } from '@/config'
import { isNativePlatform } from '@/composables/useNativePlatform'
import { usePwaInstall } from '@/composables/usePwaInstall'
import { useSettings } from '@/composables/useSettings'
import { useShoppingList } from '@/composables/useShoppingList'
import { useSnackbar } from '@/composables/useSnackbar'
import { groupLabel, sortGroupsByLabel } from '@/i18n/groupLabel'
import type { Group, Language, ThemeId } from '@/types'

const APP_VERSION = '1.0.0'

const { t } = useI18n()
const { settings, setLanguage, setTheme, setShowQuantities, resetSettings } =
  useSettings()
const list = useShoppingList()
const { show } = useSnackbar()
const {
  isInstalled,
  isIos,
  canPromptInstall,
  promptInstall
} = usePwaInstall()

const isNativeApp = isNativePlatform()

const newGroupName = ref('')
const groupError = ref('')
const addInput = ref<{ inputRef?: HTMLInputElement } | null>(null)
const groupToRemove = ref<Group | null>(null)
const removeOpen = ref(false)
const resetOpen = ref(false)
const installOpen = ref(false)

const countsByGroup = computed(() => {
  const counts = new Map<string, number>()
  for (const item of list.items.value) {
    if (!item.groupId) continue
    counts.set(item.groupId, (counts.get(item.groupId) ?? 0) + 1)
  }
  return counts
})

const existingNames = computed(
  () =>
    new Set(
      list.groups.value.map(group =>
        groupName(group).toLocaleLowerCase(settings.language)
      )
    )
)

const sortedGroups = computed(() =>
  sortGroupsByLabel(list.groups.value, t, settings.language)
)

const installTitle = computed(() =>
  isIos.value ? t('settings.iosTitle') : t('settings.androidTitle')
)

const installBody = computed(() =>
  isIos.value ? t('settings.iosBody') : t('settings.androidBody')
)

function groupName(group: Group): string {
  return groupLabel(group, t)
}

function chooseLanguage(language: Language) {
  setLanguage(language)
}

function chooseTheme(theme: ThemeId) {
  setTheme(theme)
}

async function addGroup() {
  groupError.value = ''
  const name = newGroupName.value.trim().replace(/\s+/g, ' ')

  if (!name) {
    groupError.value = t('settings.groupEmpty')
    return
  }
  if (name.length > 32) {
    groupError.value = t('settings.groupTooLong')
    return
  }
  if (existingNames.value.has(name.toLocaleLowerCase(settings.language))) {
    groupError.value = t('settings.groupExists')
    return
  }

  list.addGroup(name)
  newGroupName.value = ''
  show({
    message: t('settings.groupAdded', { name }),
    icon: 'i-lucide-tag'
  })

  await nextTick()
  addInput.value?.inputRef?.focus()
}

function askRemoveGroup(group: Group) {
  groupToRemove.value = group
  removeOpen.value = true
}

function removeGroup() {
  const group = groupToRemove.value
  if (!group) return

  const name = groupName(group)
  list.removeGroup(group.id)
  removeOpen.value = false
  groupToRemove.value = null

  show({
    message: t('settings.groupRemoved', { name }),
    icon: 'i-lucide-tag'
  })
}

function restoreDefaults() {
  list.restoreDefaultGroups()
  show({
    message: t('settings.defaultsRestored'),
    icon: 'i-lucide-rotate-ccw'
  })
}

function resetAll() {
  list.resetAll()
  resetSettings()
  newGroupName.value = ''
  groupError.value = ''
  resetOpen.value = false
  show({
    message: t('settings.resetDone'),
    icon: 'i-lucide-refresh-cw'
  })
}

async function installApp() {
  if (isInstalled.value) return

  if (!canPromptInstall.value) {
    installOpen.value = true
    return
  }

  const outcome = await promptInstall()
  if (outcome === 'accepted') {
    show({
      message: t('settings.installed'),
      icon: 'i-lucide-smartphone',
      duration: 4000
    })
  } else if (outcome === 'unavailable') {
    installOpen.value = true
  }
}
</script>

<template>
  <div class="px-4 pb-10">
    <header class="px-1 pb-5 pt-4">
      <h1 class="text-[1.75rem] font-extrabold leading-tight tracking-tight text-highlighted">
        {{ t('settings.title') }}
      </h1>
      <p class="mt-0.5 text-sm font-semibold text-muted">
        {{ t('settings.subtitle') }}
      </p>
    </header>

    <!-- Appearance -->
    <section class="mb-6">
      <div class="mb-2 flex items-center gap-2 px-1">
        <UIcon name="i-lucide-palette" class="size-4 text-primary" />
        <h2 class="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
          {{ t('settings.appearance') }}
        </h2>
      </div>

      <div class="surface-card overflow-hidden rounded-[1.5rem]">
        <div class="p-4">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h3 class="text-[15px] font-extrabold text-highlighted">
                {{ t('settings.language') }}
              </h3>
              <p class="mt-0.5 text-xs font-medium leading-relaxed text-muted">
                {{ t('settings.languageHelp') }}
              </p>
            </div>
          </div>
          <p
            v-if="settings.languageAuto"
            class="mt-1.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-primary"
          >
            <UIcon name="i-lucide-sparkles" class="size-3" />
            {{ t('settings.detected') }}
          </p>

          <div class="mt-3 grid grid-cols-2 gap-2">
            <button
              v-for="language in LANGUAGES"
              :key="language.id"
              type="button"
              class="language-option"
              :class="{ 'is-selected': settings.language === language.id }"
              @click="chooseLanguage(language.id)"
            >
              <span class="text-lg leading-none">{{ language.flag }}</span>
              <span class="min-w-0 flex-1 truncate text-left text-sm font-bold">
                {{ language.label }}
              </span>
              <UIcon
                v-if="settings.language === language.id"
                name="i-lucide-check"
                class="size-3.5 text-primary"
              />
            </button>
          </div>
        </div>

        <div class="border-t border-default p-4">
          <h3 class="text-[15px] font-extrabold text-highlighted">
            {{ t('settings.color') }}
          </h3>
          <p class="mt-0.5 text-xs font-medium leading-relaxed text-muted">
            {{ t('settings.colorHelp') }}
          </p>

          <div class="mt-3 grid grid-cols-3 gap-2">
            <button
              v-for="theme in THEMES"
              :key="theme.id"
              type="button"
              class="theme-option"
              :class="{ 'is-selected': settings.theme === theme.id }"
              @click="chooseTheme(theme.id)"
            >
              <span
                class="theme-preview"
                :style="{ background: theme.preview.background }"
              >
                <span
                  class="theme-preview-card"
                  :style="{
                    background: theme.preview.surface,
                    borderColor: theme.preview.accent + '55'
                  }"
                >
                  <span
                    class="theme-preview-line"
                    :style="{ background: theme.preview.text }"
                  />
                  <span
                    class="theme-preview-line short"
                    :style="{ background: theme.preview.text }"
                  />
                </span>
                <span
                  class="theme-preview-accent"
                  :style="{ background: theme.preview.accent }"
                />
                <span
                  v-if="settings.theme === theme.id"
                  class="theme-check"
                >
                  <UIcon name="i-lucide-check" class="size-3" />
                </span>
              </span>
              <span class="mt-1.5 block truncate text-[11px] font-bold text-toned">
                {{ t(theme.labelKey) }}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Display -->
    <section class="mb-6">
      <div class="mb-2 flex items-center gap-2 px-1">
        <UIcon name="i-lucide-eye" class="size-4 text-primary" />
        <h2 class="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
          {{ t('settings.display') }}
        </h2>
      </div>

      <div class="surface-card flex items-center gap-3 rounded-[1.5rem] p-4">
        <div class="icon-chip">
          <UIcon
            :name="settings.showQuantities ? 'i-lucide-eye' : 'i-lucide-eye-off'"
            class="size-4"
          />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-[15px] font-extrabold text-highlighted">
            {{ t('settings.showQuantities') }}
          </p>
          <p class="mt-0.5 text-xs font-medium leading-relaxed text-muted">
            {{ t('settings.showQuantitiesHelp') }}
          </p>
          <p class="mt-1 text-[10px] font-extrabold uppercase tracking-wide text-primary">
            {{
              settings.showQuantities
                ? t('settings.quantitiesOn')
                : t('settings.quantitiesOff')
            }}
          </p>
        </div>
        <USwitch
          :model-value="settings.showQuantities"
          color="primary"
          size="lg"
          :aria-label="t('settings.showQuantities')"
          @update:model-value="value => setShowQuantities(Boolean(value))"
        />
      </div>
    </section>

    <!-- Groups -->
    <section class="mb-6">
      <div class="mb-2 flex items-center gap-2 px-1">
        <UIcon name="i-lucide-tags" class="size-4 text-primary" />
        <h2 class="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
          {{ t('settings.groups') }}
        </h2>
      </div>

      <div class="surface-card overflow-hidden rounded-[1.5rem]">
        <div class="p-3 pb-2">
          <p class="px-1 pb-3 text-xs font-medium leading-relaxed text-muted">
            {{ t('settings.groupsHelp') }}
          </p>
          <form class="flex items-center gap-2" @submit.prevent="addGroup">
            <UInput
              ref="addInput"
              v-model="newGroupName"
              :placeholder="t('settings.newGroupPlaceholder')"
              icon="i-lucide-plus"
              maxlength="32"
              size="md"
              class="min-w-0 flex-1"
              :aria-label="t('settings.newGroupPlaceholder')"
              @update:model-value="groupError = ''"
            />
            <UButton
              type="submit"
              icon="i-lucide-plus"
              square
              size="md"
              :aria-label="t('settings.addGroup')"
              class="shrink-0"
            />
          </form>
          <p
            v-if="groupError"
            class="px-1 pt-2 text-xs font-semibold text-error"
            role="alert"
          >
            {{ groupError }}
          </p>
        </div>

        <ul class="mt-1 border-t border-default">
          <li
            v-for="group in sortedGroups"
            :key="group.id"
            class="flex items-center gap-2.5 border-b border-default px-4 py-2.5 last:border-b-0"
          >
            <span
              class="size-2.5 shrink-0 rounded-full"
              :style="{ backgroundColor: group.color }"
            />
            <span class="min-w-0 flex-1 truncate text-sm font-bold text-default">
              {{ groupName(group) }}
            </span>
            <span class="shrink-0 text-[11px] font-bold tabular-nums text-dimmed">
              {{
                t(
                  'settings.groupItemCount',
                  { count: countsByGroup.get(group.id) ?? 0 },
                  countsByGroup.get(group.id) ?? 0
                )
              }}
            </span>
            <UButton
              variant="ghost"
              color="neutral"
              size="xs"
              icon="i-lucide-trash"
              square
              class="shrink-0 text-dimmed hover:text-error"
              :aria-label="t('settings.removeGroup')"
              @click="askRemoveGroup(group)"
            />
          </li>
        </ul>

        <div class="border-t border-default p-2">
          <UButton
            block
            variant="ghost"
            color="neutral"
            size="sm"
            icon="i-lucide-rotate-ccw"
            class="font-semibold text-muted"
            @click="restoreDefaults"
          >
            {{ t('settings.restoreDefaults') }}
          </UButton>
        </div>
      </div>
    </section>

    <!-- Install (web/PWA only) -->
    <section v-if="!isNativeApp" class="mb-6">
      <div class="mb-2 flex items-center gap-2 px-1">
        <UIcon name="i-lucide-smartphone" class="size-4 text-primary" />
        <h2 class="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
          {{ t('settings.install') }}
        </h2>
      </div>

      <div class="surface-card rounded-[1.5rem] p-4">
        <div class="flex items-start gap-3">
          <div class="icon-chip" :class="{ 'is-success': isInstalled }">
            <UIcon
              :name="isInstalled ? 'i-lucide-circle-check' : 'i-lucide-download'"
              class="size-4"
            />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-[15px] font-extrabold text-highlighted">
              {{ isInstalled ? t('settings.installed') : t('settings.install') }}
            </p>
            <p class="mt-0.5 text-xs font-medium leading-relaxed text-muted">
              {{ isInstalled ? t('settings.installedHelp') : t('settings.installHelp') }}
            </p>
          </div>
        </div>

        <UButton
          v-if="!isInstalled"
          block
          color="primary"
          variant="soft"
          icon="i-lucide-download"
          class="mt-3 font-bold"
          @click="installApp"
        >
          {{ t('settings.installButton') }}
        </UButton>
        <div
          v-else
          class="mt-3 flex items-center gap-2 rounded-xl bg-primary/10 px-3 py-2 text-xs font-bold text-primary"
        >
          <UIcon name="i-lucide-check-check" class="size-4" />
          {{ t('settings.installed') }}
        </div>
      </div>
    </section>

    <!-- Data -->
    <section class="mb-8">
      <div class="mb-2 flex items-center gap-2 px-1">
        <UIcon name="i-lucide-database" class="size-4 text-primary" />
        <h2 class="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
          {{ t('settings.data') }}
        </h2>
      </div>

      <div class="surface-card rounded-[1.5rem] p-4">
        <div class="flex items-start gap-3">
          <div class="icon-chip">
            <UIcon name="i-lucide-shield-check" class="size-4" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-medium leading-relaxed text-muted">
              {{ t('settings.dataHelp') }}
            </p>
          </div>
        </div>
        <UButton
          block
          color="error"
          variant="soft"
          icon="i-lucide-refresh-cw"
          class="mt-3 font-bold"
          @click="resetOpen = true"
        >
          {{ t('settings.resetData') }}
        </UButton>
      </div>
    </section>

    <!-- About -->
    <footer class="flex flex-col items-center gap-2 px-4 text-center">
      <div class="brand-mark flex size-10 items-center justify-center rounded-2xl text-white">
        <UIcon name="i-lucide-shopping-basket" class="size-5" />
      </div>
      <p class="max-w-xs text-xs font-medium leading-relaxed text-muted">
        {{ t('settings.aboutBody') }}
      </p>
      <p class="text-[10px] font-bold uppercase tracking-[0.14em] text-dimmed">
        La Compra · v{{ APP_VERSION }}
      </p>
      <p class="text-[11px] font-medium text-dimmed">
        {{ t('settings.madeFor') }}
      </p>
    </footer>

    <!-- Remove group dialog -->
    <UModal
      v-model:open="removeOpen"
      :title="groupToRemove ? t('settings.removeGroupTitle', { name: groupName(groupToRemove) }) : t('settings.removeGroup')"
      :description="t('settings.removeGroupBody')"
    >
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton color="neutral" variant="ghost" @click="removeOpen = false">
            {{ t('common.cancel') }}
          </UButton>
          <UButton color="error" icon="i-lucide-trash" @click="removeGroup">
            {{ t('settings.removeGroupConfirm') }}
          </UButton>
        </div>
      </template>
    </UModal>

    <!-- Reset dialog -->
    <UModal
      v-model:open="resetOpen"
      :title="t('settings.resetTitle')"
      :description="t('settings.resetBody')"
    >
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton color="neutral" variant="ghost" @click="resetOpen = false">
            {{ t('common.cancel') }}
          </UButton>
          <UButton color="error" icon="i-lucide-refresh-cw" @click="resetAll">
            {{ t('settings.resetConfirm') }}
          </UButton>
        </div>
      </template>
    </UModal>

    <!-- Install instructions dialog -->
    <UModal
      v-model:open="installOpen"
      :title="installTitle"
      :description="installBody"
    >
      <template #body>
        <ol class="space-y-3">
          <li class="flex items-start gap-3">
            <span class="step-number">1</span>
            <p class="pt-0.5 text-sm font-medium text-default">
              {{ isIos ? t('settings.iosStep1') : t('settings.androidStep1') }}
            </p>
          </li>
          <li class="flex items-start gap-3">
            <span class="step-number">2</span>
            <p class="pt-0.5 text-sm font-medium text-default">
              {{ isIos ? t('settings.iosStep2') : t('settings.androidStep2') }}
            </p>
          </li>
          <li class="flex items-start gap-3">
            <span class="step-number">3</span>
            <p class="pt-0.5 text-sm font-medium text-default">
              {{ isIos ? t('settings.iosStep3') : t('settings.androidStep3') }}
            </p>
          </li>
        </ol>
      </template>
      <template #footer>
        <div class="flex w-full justify-end">
          <UButton color="primary" @click="installOpen = false">
            {{ t('common.done') }}
          </UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>

<style scoped>
.language-option {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
  padding: 0.55rem 0.65rem;
  border-radius: 0.9rem;
  border: 1px solid var(--ui-border);
  background: var(--ui-bg-muted);
  color: var(--ui-text-toned);
  transition:
    border-color 160ms ease,
    background-color 160ms ease,
    transform 160ms ease;
}

.language-option:hover {
  background: var(--ui-bg-accented);
}

.language-option:active {
  transform: scale(0.98);
}

.language-option.is-selected {
  border-color: color-mix(in oklab, var(--ui-primary) 55%, var(--ui-border));
  background: color-mix(in oklab, var(--ui-primary) 9%, var(--ui-bg-elevated));
  color: var(--ui-text-highlighted);
  box-shadow: 0 0 0 1px color-mix(in oklab, var(--ui-primary) 25%, transparent);
}

.theme-option {
  min-width: 0;
  text-align: left;
}

.theme-preview {
  position: relative;
  display: block;
  height: 3.6rem;
  border-radius: 0.9rem;
  border: 1px solid var(--ui-border);
  overflow: hidden;
  transition:
    transform 160ms ease,
    box-shadow 160ms ease,
    border-color 160ms ease;
}

.theme-option:hover .theme-preview {
  transform: translateY(-1px);
}

.theme-option.is-selected .theme-preview {
  border-color: color-mix(in oklab, var(--ui-primary) 70%, var(--ui-border));
  box-shadow:
    0 0 0 1.5px color-mix(in oklab, var(--ui-primary) 55%, transparent),
    0 8px 16px -12px rgba(0, 0, 0, 0.45);
}

.theme-preview-card {
  position: absolute;
  left: 0.55rem;
  right: 0.55rem;
  top: 0.75rem;
  bottom: 0.45rem;
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
  padding: 0.4rem;
  border-radius: 0.4rem;
  border: 1px solid;
}

.theme-preview-line {
  display: block;
  height: 0.22rem;
  width: 60%;
  border-radius: 999px;
  opacity: 0.55;
}

.theme-preview-line.short {
  width: 38%;
  opacity: 0.3;
}

.theme-preview-accent {
  position: absolute;
  right: 0.55rem;
  bottom: 0.55rem;
  width: 1rem;
  height: 0.35rem;
  border-radius: 999px;
}

.theme-check {
  position: absolute;
  top: 0.35rem;
  right: 0.35rem;
  display: grid;
  place-items: center;
  width: 1.1rem;
  height: 1.1rem;
  border-radius: 999px;
  background: var(--ui-primary);
  color: var(--ui-text-inverted);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
}

.icon-chip {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.8rem;
  color: var(--ui-primary);
  background: color-mix(in oklab, var(--ui-primary) 10%, transparent);
  border: 1px solid color-mix(in oklab, var(--ui-primary) 16%, transparent);
}

.icon-chip.is-success {
  color: var(--ui-primary);
  background: color-mix(in oklab, var(--ui-primary) 13%, transparent);
}

.step-number {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 999px;
  background: color-mix(in oklab, var(--ui-primary) 12%, transparent);
  color: var(--ui-primary);
  font-size: 0.7rem;
  font-weight: 800;
}
</style>
