import type { Group } from '@/types'

type GroupLike = Pick<Group, 'defaultKey' | 'name'>

/** Localised label for a built-in or custom group. */
export function groupLabel(group: GroupLike, t: (key: string) => string): string {
  if (group.defaultKey) return t(`groups.defaults.${group.defaultKey}`)
  return group.name || t('groups.ungrouped')
}
