<script setup lang="ts">
import { computed } from 'vue'
import { useBaseKitLabels } from '../composables/useBaseKit'
import type { BaseKitMotion } from '../utils/motion'

/**
 * Where a record stands, in a few sentences — above everything else on it.
 *
 *  ┃ ✦ STATUS                              Written by AI · 2 min ago
 *  ┃ In review with Anna since yesterday. The migration is done,
 *  ┃ what is missing is the sign-off for the new price list.
 *
 * For text a machine writes and rewrites: a summary that follows the history
 * of a ticket, an order, a customer. Two things set it apart from a paragraph.
 *
 * It changes while somebody is looking. `pending` says a newer version is on
 * its way, and the text stays readable meanwhile — a skeleton would take away
 * what is still true for the most part. The new text then fades over the old
 * one instead of jumping.
 *
 * And the reader has to be able to tell who wrote it. `source` takes that
 * line, already translated. Text written by a model should say so; this
 * component cannot know, so it does not guess.
 *
 *   <BaseKitDigest :text="summary.text" :pending="summary.pending"
 *     label="Status" source="Written by AI · 2 min ago" />
 *
 * The text is plain text and is escaped. Not Markdown on purpose: a digest
 * that needs headings is a report.
 */
const props = withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  text?: string | null
  /** Small heading above the text. */
  label?: string
  icon?: string
  /** Who wrote it and when, already translated. */
  source?: string
  /** A newer version is being written. The current text stays. */
  pending?: boolean
  /** Replaces `source` while pending. Defaults to "Updating…" from `useBaseKit()`. */
  pendingLabel?: string
}>(), {
  text: null,
  label: '',
  icon: 'i-lucide-sparkles',
  source: '',
  pending: false,
  pendingLabel: '',
})

const labels = useBaseKitLabels()
const note = computed(() => props.pending ? (props.pendingLabel || labels.value.updating) : props.source)
</script>

<template>
  <section class="basekit-digest" :class="{ 'basekit-digest--pending': pending }" :aria-busy="pending" data-test="digest" :data-basekit-motion="motion">
    <header class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      <span class="inline-flex items-center gap-1.5 font-medium text-highlighted">
        <UIcon v-if="icon" :name="icon" class="basekit-digest__icon size-3.5" />
        {{ label }}
      </span>
      <span v-if="note || $slots.source" class="ms-auto text-muted" data-test="digest-source">
        <slot v-if="!pending" name="source">{{ note }}</slot>
        <template v-else>{{ note }}</template>
      </span>
    </header>

    <div class="mt-2" aria-live="polite">
      <Transition name="basekit-digest-text" mode="out-in">
        <p v-if="text" :key="text" class="max-w-prose text-pretty text-base/7 text-default" data-test="digest-text">{{ text }}</p>
        <p v-else class="text-sm text-muted" data-test="digest-empty">{{ labels.empty }}</p>
      </Transition>
    </div>

    <div v-if="$slots.default" class="mt-4">
      <slot />
    </div>
  </section>
</template>

<style scoped>
/*
 * A hairline in the accent colour instead of a box. The digest sits above
 * cards and tables; one more frame would make it one more card, and it is
 * meant to be read first.
 */
.basekit-digest {
  position: relative;
  padding-inline-start: 1.25rem;
}
.basekit-digest::before {
  content: '';
  position: absolute;
  inset-block: 0.125rem;
  inset-inline-start: 0;
  width: 2px;
  border-radius: 2px;
  background: var(--basekit-accent);
}
.basekit-digest__icon {
  color: var(--basekit-accent);
}

/* While a new version is being written, light runs down the line. */
.basekit-digest--pending::before {
  background: linear-gradient(
    180deg,
    color-mix(in oklab, var(--basekit-accent) 25%, transparent) 0%,
    var(--basekit-accent) 50%,
    color-mix(in oklab, var(--basekit-accent) 25%, transparent) 100%
  ) 0 0 / 100% 200%;
  animation: basekit-digest-run calc(1.8s * min(var(--basekit-pace), 1)) linear infinite;
}

@keyframes basekit-digest-run {
  from { background-position: 0 200%; }
  to { background-position: 0 0; }
}

.basekit-digest-text-enter-active {
  transition: opacity calc(var(--basekit-motion) * var(--basekit-fade)) var(--basekit-ease), transform calc(var(--basekit-motion) * var(--basekit-pace)) var(--basekit-ease-move);
}
.basekit-digest-text-leave-active {
  transition: opacity calc(120ms * var(--basekit-fade)) linear;
}
.basekit-digest-text-enter-from {
  opacity: 0;
  transform: translateY(calc(var(--basekit-rise) / 2 * var(--basekit-travel)));
}
.basekit-digest-text-leave-to {
  opacity: 0;
}
</style>
