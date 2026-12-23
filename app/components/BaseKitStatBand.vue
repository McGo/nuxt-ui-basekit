<script setup lang="ts">
/**
 * Several figures as one band with rules between them.
 *
 *  ──────────────────────────────────────────────────────────────
 *   To do      │ Overdue    │ Coupons      │ Unread news
 *   4          │ ⚠ 1        │ 9            │ 4
 *   tasks      │ do first   │ next 17 Jan  │ since last visit
 *  ──────────────────────────────────────────────────────────────
 *
 * Four `BaseKitStatTile`s side by side are four boxes saying one thing: here
 * is where you stand. The band says it once. Use the tile for a figure that
 * stands alone, the band for a row of them.
 *
 * One line from `sm`, two by two below. Each entry may link (`to`); the whole
 * entry is the target then.
 *
 * `tone: 'alert'` colours the figure only above zero, with an icon beside it,
 * same as the tile: "0 overdue" is the normal state, and colour alone is no
 * message under a red-green deficiency. `display` replaces the formatted
 * number when the value needs a unit.
 *
 * The slot `item` replaces the content of an entry and receives it — for a
 * band of short facts rather than numbers ("Open · until 8 pm").
 *
 * `label` names the band for screen readers; without it the band is a plain
 * group.
 */
import { NuxtLink } from '#components'
import BaseKitNumber from './BaseKitNumber.vue'
import type { BaseKitMotion } from '../utils/motion'

export interface BaseKitStatBandItem {
  key: string
  label: string
  value: number
  hint?: string
  to?: string
  tone?: 'alert' | 'neutral'
  /** Shown instead of the formatted value, e.g. "1.2 GB". */
  display?: string
}

withDefaults(defineProps<{
  items: BaseKitStatBandItem[]
  label?: string
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
}>(), {
  label: undefined,
  motion: undefined,
})

function flagged(item: BaseKitStatBandItem): boolean {
  return item.tone === 'alert' && item.value > 0
}
</script>

<template>
  <div
    role="group"
    :aria-label="label"
    class="basekit-band"
    data-test="stat-band"
    :data-basekit-motion="motion"
  >
    <component
      :is="item.to ? NuxtLink : 'div'"
      v-for="item in items"
      :key="item.key"
      :to="item.to"
      class="basekit-band__item group"
      :data-link="item.to ? '' : undefined"
      data-test="stat-band-item"
    >
      <slot name="item" :item="item">
        <span class="block truncate text-xs font-medium text-muted" :title="item.label" data-slot="label">{{ item.label }}</span>
        <span
          class="mt-1 flex items-center gap-1.5 text-2xl font-semibold leading-tight"
          :class="flagged(item) ? 'text-error' : 'text-highlighted'"
          data-slot="value"
        >
          <UIcon v-if="flagged(item)" name="i-lucide-alert-triangle" class="size-4 shrink-0" />
          <template v-if="item.display !== undefined">{{ item.display }}</template>
          <BaseKitNumber v-else :value="item.value" />
        </span>
        <span
          v-if="item.hint"
          class="mt-1 block truncate text-xs text-dimmed"
          :class="item.to ? 'group-hover:underline' : ''"
          data-slot="hint"
        >{{ item.hint }}</span>
      </slot>
    </component>
  </div>
</template>

<style scoped>
.basekit-band {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border-block: 1px solid var(--ui-border);
}
.basekit-band__item {
  display: block;
  min-width: 0;
  padding: 0.875rem 1rem 0.875rem 0;
}
.basekit-band__item:nth-child(even) {
  padding-left: 1rem;
  border-left: 1px solid var(--ui-border);
}
.basekit-band__item:nth-child(n + 3) {
  border-top: 1px solid var(--ui-border);
}
.basekit-band__item[data-link]:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: -2px;
}
@media (min-width: 640px) {
  .basekit-band {
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    grid-template-columns: none;
  }
  .basekit-band__item:nth-child(n) {
    padding: 1rem 1.25rem;
    border-top: 0;
    border-left: 1px solid var(--ui-border);
  }
  .basekit-band__item:first-child {
    padding-left: 0;
    border-left: 0;
  }
}
</style>
