<script setup lang="ts">
defineProps<{
  icon: string
  title: string
  body: string
  tone?: 'primary' | 'success'
}>()
</script>

<template>
  <div class="flex flex-col items-center px-5 py-5 text-center sm:py-8">
    <div class="empty-illustration" :class="tone === 'success' ? 'is-success' : ''">
      <span class="empty-ring empty-ring-one" />
      <span class="empty-ring empty-ring-two" />
      <span class="empty-icon">
        <UIcon :name="icon" class="size-8" />
      </span>
      <UIcon name="i-lucide-sparkles" class="empty-spark empty-spark-one" />
      <UIcon name="i-lucide-sparkles" class="empty-spark empty-spark-two" />
    </div>

    <h2 class="text-balance mt-4 text-xl font-extrabold tracking-tight text-highlighted">
      {{ title }}
    </h2>
    <p class="text-balance mt-2 max-w-xs text-sm font-medium leading-relaxed text-muted">
      {{ body }}
    </p>

    <div v-if="$slots.default" class="mt-4 flex flex-col items-center gap-1.5">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.empty-illustration {
  position: relative;
  display: grid;
  place-items: center;
  width: 5.75rem;
  height: 5.75rem;
}

.empty-ring {
  position: absolute;
  border-radius: 999px;
  border: 1px solid color-mix(in oklab, var(--ui-primary) 20%, transparent);
}

.empty-ring-one {
  inset: 0;
  background: color-mix(in oklab, var(--ui-primary) 7%, transparent);
}

.empty-ring-two {
  inset: 0.65rem;
  background: color-mix(in oklab, var(--ui-primary) 10%, transparent);
}

.empty-icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 3.4rem;
  height: 3.4rem;
  border-radius: 1.1rem;
  color: var(--ui-primary);
  background: var(--ui-bg-elevated);
  border: 1px solid color-mix(in oklab, var(--ui-primary) 20%, var(--ui-border));
  box-shadow:
    0 14px 30px -18px color-mix(in oklab, var(--ui-primary) 65%, transparent),
    inset 0 1px 0 color-mix(in oklab, white 45%, transparent);
  transform: rotate(-5deg);
}

.is-success .empty-icon {
  transform: rotate(4deg);
}

.empty-spark {
  position: absolute;
  color: color-mix(in oklab, var(--ui-primary) 60%, transparent);
  width: 0.9rem;
  height: 0.9rem;
}

.empty-spark-one {
  top: 0.3rem;
  right: 0.55rem;
}

.empty-spark-two {
  bottom: 0.75rem;
  left: 0.15rem;
  width: 0.65rem;
  height: 0.65rem;
  opacity: 0.7;
}
</style>
