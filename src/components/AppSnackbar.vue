<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useSnackbar } from '@/composables/useSnackbar'

const { t } = useI18n()
const { snackbar, hide, runAction } = useSnackbar()
</script>

<template>
  <Transition name="snackbar">
    <div
      v-if="snackbar.open"
      class="pointer-events-none absolute inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+4.9rem)] z-50 flex justify-center"
    >
      <div
        class="pointer-events-auto relative flex w-full items-center gap-2.5 overflow-hidden rounded-2xl border border-default bg-elevated px-3 py-2.5 shadow-[0_18px_45px_-20px_rgba(0,0,0,0.55)]"
        role="status"
        aria-live="polite"
      >
        <span class="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
          <UIcon :name="snackbar.icon" class="size-4" />
        </span>

        <p class="min-w-0 flex-1 truncate text-xs font-bold text-highlighted">
          {{ snackbar.message }}
        </p>

        <UButton
          v-if="snackbar.actionLabel"
          variant="ghost"
          color="primary"
          size="xs"
          class="shrink-0 font-extrabold"
          @click="runAction"
        >
          {{ snackbar.actionLabel }}
        </UButton>

        <UButton
          variant="ghost"
          color="neutral"
          size="xs"
          icon="i-lucide-x"
          square
          class="shrink-0 text-dimmed"
          :aria-label="t('common.close')"
          @click="hide"
        />

        <span
          :key="snackbar.animationKey"
          class="snackbar-progress"
          :style="{ animationDuration: `${snackbar.duration}ms` }"
        />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.snackbar-progress {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 2px;
  width: 100%;
  background: color-mix(in oklab, var(--ui-primary) 75%, transparent);
  transform-origin: left;
  animation: snackbar-progress linear forwards;
}

@keyframes snackbar-progress {
  from {
    transform: scaleX(1);
  }
  to {
    transform: scaleX(0);
  }
}
</style>
