<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { TabId } from '@/types'

const props = defineProps<{
  active: TabId
  remaining: number
  purchased: number
}>()

const emit = defineEmits<{
  'update:active': [tab: TabId]
}>()

const { t } = useI18n()

const tabs = computed(() => [
  {
    id: 'purchase' as const,
    label: t('nav.purchase'),
    icon: 'i-lucide-list-todo',
    badge: props.remaining
  },
  {
    id: 'purchased' as const,
    label: t('nav.purchased'),
    icon: 'i-lucide-check-check',
    badge: props.purchased
  },
  {
    id: 'settings' as const,
    label: t('nav.settings'),
    icon: 'i-lucide-settings-2',
    badge: 0
  }
])
</script>

<template>
  <nav
    class="app-nav z-30 shrink-0 border-t border-default/80 px-3 pt-1.5"
    style="padding-bottom: calc(env(safe-area-inset-bottom) + 0.45rem)"
    aria-label="La Compra"
  >
    <div class="grid grid-cols-3 gap-1">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="group flex min-w-0 flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 transition-colors"
        :class="
          active === tab.id
            ? 'text-primary'
            : 'text-muted hover:text-toned'
        "
        :aria-current="active === tab.id ? 'page' : undefined"
        @click="emit('update:active', tab.id)"
      >
        <span
          class="relative flex h-7 w-14 items-center justify-center rounded-full transition-all duration-200"
          :class="
            active === tab.id
              ? 'bg-primary/12 shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--ui-primary)_16%,transparent)]'
              : 'group-hover:bg-muted'
          "
        >
          <UIcon :name="tab.icon" class="size-[1.15rem]" />
          <span
            v-if="tab.badge > 0"
            class="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-extrabold tabular-nums leading-none text-inverted"
          >
            {{ tab.badge > 99 ? '99+' : tab.badge }}
          </span>
        </span>
        <span class="w-full truncate text-[10px] font-extrabold leading-none">
          {{ tab.label }}
        </span>
      </button>
    </div>
  </nav>
</template>
