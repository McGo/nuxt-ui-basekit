<script setup lang="ts">
/**
 * One row of `BaseKitList`: title, a line of meta below, whatever belongs on
 * the right.
 *
 *  ┌──────────────────────────────────────────────────────┐
 *  ▌ [leading]  overline                                  │
 *  ▌            Title                     [trailing]   ›  │
 *  ▌            meta                                      │
 *  └──────────────────────────────────────────────────────┘
 *
 * With `to` the whole row is the link and gets a chevron — one target per
 * row, not a title link plus a "details" button that go to the same place.
 * A row with its own buttons in `trailing` should therefore not take `to`:
 * a button inside a link is a target inside a target.
 *
 * `tone` draws a short bar on the inner left edge. It never carries the
 * message alone — a badge or the meta line says the same in words, because a
 * red bar says nothing under a red-green deficiency.
 *
 * `as` sets the element of the title. Rows on a page of news are headings in
 * the outline of that page (`h2`); rows of a task list are not (`span`, the
 * default).
 *
 * `muted` lets a settled row step back.
 */
import { NuxtLink } from '#components'

const props = withDefaults(defineProps<{
  title: string
  /** Second line, e.g. a due date. The slot `meta` replaces it. */
  meta?: string
  to?: string
  tone?: 'neutral' | 'ok' | 'warn' | 'error'
  muted?: boolean
  as?: 'span' | 'h2' | 'h3' | 'h4'
}>(), {
  meta: undefined,
  to: undefined,
  tone: 'neutral',
  muted: false,
  as: 'span',
})
</script>

<template>
  <li
    class="basekit-list-item"
    data-test="list-item"
    :data-tone="props.tone"
    :data-muted="props.muted || undefined"
  >
    <component
      :is="props.to ? NuxtLink : 'div'"
      :to="props.to"
      class="basekit-list-item__row group"
      :data-link="props.to ? '' : undefined"
    >
      <span v-if="$slots.leading" class="shrink-0" data-slot="leading"><slot name="leading" /></span>

      <span class="min-w-0 flex-1">
        <span v-if="$slots.overline" class="mb-0.5 block text-xs text-muted" data-slot="overline"><slot name="overline" /></span>
        <component
          :is="props.as"
          class="m-0 block text-sm font-semibold leading-snug text-highlighted"
          :class="props.to ? 'group-hover:underline' : ''"
          data-slot="title"
        >{{ props.title }}</component>
        <span v-if="$slots.meta || props.meta" class="mt-0.5 block text-sm text-muted" data-slot="meta"><slot name="meta">{{ props.meta }}</slot></span>
        <slot />
      </span>

      <span v-if="$slots.trailing" class="flex shrink-0 items-center gap-2" data-slot="trailing"><slot name="trailing" /></span>
      <UIcon v-if="props.to" name="i-lucide-chevron-right" class="size-4 shrink-0 self-center text-dimmed" />
    </component>
  </li>
</template>

<style scoped>
.basekit-list-item {
  position: relative;
}
.basekit-list-item__row {
  display: flex;
  align-items: flex-start;
  gap: 0.875rem;
  padding: 0.875rem 1.125rem;
}
.basekit-list-item__row[data-link] {
  transition: background-color calc(150ms * var(--basekit-fade)) var(--basekit-ease);
}
.basekit-list-item__row[data-link]:hover {
  background: color-mix(in srgb, var(--ui-bg-elevated) 60%, transparent);
}
.basekit-list-item__row[data-link]:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: -2px;
}
/* Inside the edge, so the surface stays a surface. */
.basekit-list-item[data-tone='ok']::before,
.basekit-list-item[data-tone='warn']::before,
.basekit-list-item[data-tone='error']::before {
  content: '';
  position: absolute;
  inset-block: 0.75rem;
  left: 0;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--basekit-tone);
}
.basekit-list-item[data-tone='ok'] { --basekit-tone: var(--basekit-state-ok); }
.basekit-list-item[data-tone='warn'] { --basekit-tone: var(--basekit-state-warn); }
.basekit-list-item[data-tone='error'] { --basekit-tone: var(--basekit-state-error); }
.basekit-list-item[data-muted] {
  opacity: 0.72;
}
@media (max-width: 639px) {
  .basekit-list-item__row {
    padding: 0.875rem 1rem;
  }
}
</style>
