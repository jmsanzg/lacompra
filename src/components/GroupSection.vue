<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useShoppingList } from '@/composables/useShoppingList'
import { useSettings } from '@/composables/useSettings'
import { groupLabel, sortGroupsByLabel } from '@/i18n/groupLabel'
import type { GroupOption, Item, ItemSection } from '@/types'
import ItemRow from './ItemRow.vue'

const props = defineProps<{
  section: ItemSection
  showQuantities: boolean
  leavingIds: string[]
}>()

const emit = defineEmits<{
  toggle: [item: Item, value: boolean]
  'add-after': [item: Item]
  remove: [item: Item]
  'update-text': [item: Item, value: string]
  'update-quantity': [item: Item, value: number]
  'move-to-group': [item: Item, groupId: string]
}>()

const { t } = useI18n()
const list = useShoppingList()
const { settings } = useSettings()
const groupOptions = computed<GroupOption[]>(() =>
  sortGroupsByLabel(list.groups.value, t, settings.language).map(group => ({
    id: group.id,
    label: groupLabel(group, t),
    color: group.color
  }))
)

const title = computed(() => groupLabel(props.section, t))
</script>

<template>
  <section class="mb-4 last:mb-0">
    <header class="flex items-center gap-2 px-2 pb-1.5">
      <span
        class="size-2 rounded-full"
        :style="{ backgroundColor: section.color }"
        aria-hidden="true"
      />
      <h2 class="min-w-0 flex-1 truncate text-[11px] font-extrabold uppercase tracking-[0.13em] text-muted">
        {{ title }}
      </h2>
      <span class="rounded-full bg-muted px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-muted">
        {{ section.items.length }}
      </span>
    </header>

    <ul class="group-list surface-card list-none overflow-hidden rounded-[1.35rem] p-1">
      <li
        v-for="item in section.items"
        :key="item.id"
        class="item-shell"
        :class="{ 'is-leaving': leavingIds.includes(item.id) }"
      >
        <div class="item-shell-inner">
          <ItemRow
            :item="item"
            :leaving="leavingIds.includes(item.id)"
            :show-quantity="showQuantities"
            :group-options="groupOptions"
            :current-group-id="section.groupId"
            :group-color="section.color"
            @toggle="value => emit('toggle', item, value)"
            @add-after="emit('add-after', item)"
            @remove="emit('remove', item)"
            @update-text="value => emit('update-text', item, value)"
            @update-quantity="value => emit('update-quantity', item, value)"
            @move-to-group="groupId => emit('move-to-group', item, groupId)"
          />
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.group-list > li + li {
  border-top: 1px solid var(--ui-border-muted);
}
</style>
