<script setup lang="ts">
import { NuxtLink } from '#components'
import BaseKitDoneMark from './BaseKitDoneMark.vue'
import type { BaseKitMotion } from '../utils/motion'

/**
 * What a record needs right now — and the buttons that move it on.
 *
 *  ┌────────────────────────────────────────────────────────────┐
 *  │ In progress                                                │
 *  │ It is your turn.                  [Reject]  [ To review ]  │
 *  │ ────────────────────────────────────────────────────────── │
 *  │ ○ Estimate is missing                              Add     │
 *  │ ! Blocked by ACME-12                                       │
 *  └────────────────────────────────────────────────────────────┘
 *
 * A detail page knows thirty things about a record, and at any moment three
 * of them matter. This puts those three where the eye lands, and leaves the
 * other twenty-seven to the page underneath.
 *
 * **The caller decides what matters.** Which fields a step requires and what
 * blocks it are rules of the application; this only gives them a fixed place
 * and order. Pass open points only. Whatever is settled does not belong here:
 * a list of ticks is something to read, not something to do.
 *
 * A point either leads somewhere (`to`), or offers something (`action`, which
 * comes back as `@select` with the key), or just states a fact. With no points
 * the list is left out and the panel shrinks to its one line.
 *
 * The line under the title can hold a control instead of a sentence, the
 * person in charge as a menu for instance: use the `description` slot. The
 * default slot closes the panel and takes what belongs to the next step but is
 * no button, typically the field for a comment.
 */
export interface BaseKitStepPoint {
  key: string
  label: string
  /** Quiet second part behind the label. */
  hint?: string
  /** `todo`: somebody has to do it. `warn`: it stands in the way. `info`: good to know. */
  tone?: 'todo' | 'warn' | 'info'
  /** Makes the row a link. */
  to?: string
  /** Label of a button at the end of the row. */
  action?: string
}

withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  /** The step the record is in. */
  title: string
  /** One sentence: whose turn it is, or what happens next. */
  description?: string
  points?: BaseKitStepPoint[]
  /** Nothing follows any more. Puts a tick in front, drawn when this turns true. */
  done?: boolean
}>(), {
  description: '',
  points: () => [],
  done: false,
})

const emit = defineEmits<{ select: [key: string] }>()

const ICONS = { todo: 'i-lucide-circle-dashed', warn: 'i-lucide-triangle-alert', info: 'i-lucide-info' }
const COLOURS = { todo: 'text-primary', warn: 'text-warning', info: 'text-dimmed' }
</script>

<template>
  <section class="basekit-step" data-test="next-step" :data-basekit-motion="motion">
    <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
      <BaseKitDoneMark :done="done" class="-me-3" />
      <div class="min-w-0 flex-1 basis-56">
        <h2 class="truncate text-sm font-semibold text-highlighted"><slot name="title">{{ title }}</slot></h2>
        <div v-if="description || $slots.description" class="mt-0.5 text-sm text-muted" data-test="next-step-description"><slot name="description">{{ description }}</slot></div>
      </div>
      <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2">
        <slot name="actions" />
      </div>
    </div>

    <TransitionGroup v-if="points.length" tag="ul" name="basekit-step-point" class="basekit-step__points">
      <li v-for="p in points" :key="p.key" class="flex min-h-9 items-center gap-2.5 text-sm" data-test="next-step-point" :data-tone="p.tone ?? 'todo'">
        <UIcon :name="ICONS[p.tone ?? 'todo']" class="size-4 shrink-0" :class="COLOURS[p.tone ?? 'todo']" />
        <component :is="p.to ? NuxtLink : 'span'" v-bind="p.to ? { to: p.to } : {}" class="min-w-0 flex-1 truncate" :class="{ 'hover:text-primary': p.to }">
          {{ p.label }}<span v-if="p.hint" class="text-muted"> · {{ p.hint }}</span>
        </component>
        <UButton v-if="p.action" size="xs" color="neutral" variant="ghost" data-test="next-step-select" @click="emit('select', p.key)">{{ p.action }}</UButton>
      </li>
    </TransitionGroup>

    <div v-if="$slots.default" class="mt-4">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.basekit-step {
  padding: 1rem 1.25rem;
  border: 1px solid var(--ui-border);
  border-radius: calc(var(--ui-radius) * 3);
  background: var(--ui-bg);
  box-shadow: var(--basekit-shadow);
}
.basekit-step__points {
  position: relative;
  margin-top: 0.875rem;
  padding-top: 0.5rem;
  border-top: 1px solid var(--ui-border);
}

/* A settled point fades and the ones below close the gap. */
.basekit-step-point-move {
  transition: transform calc(320ms * var(--basekit-pace)) var(--basekit-ease-move);
}
.basekit-step-point-enter-active,
.basekit-step-point-leave-active {
  transition: opacity calc(260ms * var(--basekit-fade)) var(--basekit-ease), transform calc(320ms * var(--basekit-pace)) var(--basekit-ease-move);
}
.basekit-step-point-enter-from,
.basekit-step-point-leave-to {
  opacity: 0;
}
.basekit-step-point-leave-active {
  position: absolute;
  inset-inline: 0;
}
</style>
