<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePwaInstall } from '@/composables/usePwaInstall'
import { useSnackbar } from '@/composables/useSnackbar'

const { t } = useI18n()
const { canPromptInstall, promptInstall } = usePwaInstall()
const { show } = useSnackbar()

async function install() {
  const outcome = await promptInstall()
  if (outcome === 'accepted') {
    show({
      message: t('settings.installed'),
      icon: 'i-lucide-smartphone'
    })
  }
}
</script>

<template>
  <header
    class="app-header z-30 shrink-0 border-b border-default/70 px-4 pb-3"
    style="padding-top: calc(env(safe-area-inset-top) + 0.8rem)"
  >
    <div class="flex items-center gap-3">
      <div
        class="brand-mark flex size-10 shrink-0 items-center justify-center rounded-[0.95rem] text-white"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-shopping-basket" class="size-5" />
      </div>

      <div class="min-w-0">
        <p class="truncate text-[1.05rem] font-extrabold leading-none tracking-tight text-highlighted">
          {{ t('app.name') }}
        </p>
        <p class="mt-1 truncate text-[10px] font-bold uppercase tracking-[0.13em] text-muted">
          {{ t('app.tagline') }}
        </p>
      </div>

      <div class="ml-auto flex items-center gap-1">
        <slot name="actions" />

        <UButton
          v-if="canPromptInstall"
          variant="soft"
          color="primary"
          size="sm"
          icon="i-lucide-download"
          square
          class="rounded-xl"
          :aria-label="t('settings.installButton')"
          :title="t('settings.installButton')"
          @click="install"
        />
      </div>
    </div>
  </header>
</template>
