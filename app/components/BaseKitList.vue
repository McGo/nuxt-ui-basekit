<script setup lang="ts">
/**
 * Records of one kind as one surface with rules between them.
 *
 *  ┌──────────────────────────────────────────────┐
 *  │ Meter reading, week 2        Overdue      ›  │
 *  ├──────────────────────────────────────────────┤
 *  │ Window display, January      due in 2 days › │
 *  ├──────────────────────────────────────────────┤
 *  │ Energy labels                due in 9 days › │
 *  └──────────────────────────────────────────────┘
 *
 * The alternative is a card per record, and that is the usual mistake: six
 * tasks become six boxes with six shadows and twelve margins, and the page
 * reads as a pile of things rather than a list. The rule says "next item";
 * a gap plus a border says "something else".
 *
 * Fill it with `BaseKitListItem`. Records that are compared column by column
 * belong in `BaseKitDataTable`; a record that stands on its own (the one next
 * task, a form) may still be a card.
 *
 * `variant="plain"` drops the surface and keeps the rules — for a list inside
 * something that already is a surface, so there is no box in a box.
 *
 * `bleed` lets the list run to the screen edge below `sm`, without rounding or
 * side border: on a phone the frame costs width and says nothing. It pulls out
 * by `--basekit-list-bleed` (1rem, the padding of `UContainer` on a phone).
 */
withDefaults(defineProps<{
  variant?: 'surface' | 'plain'
  bleed?: boolean
}>(), {
  variant: 'surface',
  bleed: false,
})
</script>

<template>
  <ul
    role="list"
    class="basekit-list"
    data-test="list"
    :data-variant="variant"
    :data-bleed="bleed || undefined"
  >
    <slot />
  </ul>
</template>

<style scoped>
.basekit-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.basekit-list[data-variant='surface'] {
  overflow: hidden;
  border: 1px solid var(--ui-border);
  border-radius: calc(var(--ui-radius) * 3);
  background: var(--ui-bg);
  box-shadow: var(--basekit-shadow);
}
.basekit-list[data-variant='plain'] {
  border-block: 1px solid var(--ui-border);
}
.basekit-list > :deep(li + li) {
  border-top: 1px solid var(--ui-border);
}
@media (max-width: 639px) {
  .basekit-list[data-bleed] {
    margin-inline: calc(var(--basekit-list-bleed, 1rem) * -1);
    border-inline: 0;
    border-radius: 0;
    box-shadow: none;
  }
}
</style>
