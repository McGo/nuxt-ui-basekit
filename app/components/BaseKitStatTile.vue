<script setup lang="ts">
/**
 * A number with a label — the right shape for a single value.
 *
 * A bar chart with exactly one bar says no more than the number itself and
 * costs four times the space. Which is why counts and to-do figures are tiles
 * here and not charts.
 *
 * `tone` only colours when the number is above zero: "0 open items" is not a
 * warning, it is the normal state.
 *
 * A new value is counted up or down to. `display` replaces the formatted number when the value needs a unit —
 * bytes, a duration. The slot `trend` takes a `BaseKitChartSparkline` under
 * the number: the course next to the amount, in the same card.
 */
import { computed } from 'vue'
import { NuxtLink } from '#components'
import BaseKitNumber from './BaseKitNumber.vue'
import type { BaseKitMotion } from '../utils/motion'

const props = withDefaults(defineProps<{
  label: string
  value: number
  hint?: string
  href?: string
  icon?: string
  tone?: 'alert' | 'info' | 'neutral'
  /** Shown instead of the formatted value, e.g. "1.2 GB". */
  display?: string
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
}>(), {
  display: undefined,
  hint: undefined,
  href: undefined,
  icon: undefined,
  tone: 'neutral',
})

const valueClass = computed(() => {
  if (props.value === 0 || props.tone === 'neutral') return 'text-highlighted'
  return props.tone === 'alert' ? 'text-error' : 'text-highlighted'
})

/** The dot next to the number carries the same message as the colour — the
 *  colour alone would carry none under a red-green deficiency. */
const flagged = computed(() => props.value > 0 && props.tone === 'alert')
</script>

<template>
  <component
    :is="props.href ? NuxtLink : 'div'"
    :to="props.href"
    :data-basekit-motion="motion"
    class="block rounded-lg border border-default bg-default p-4 transition-colors duration-[calc(150ms*var(--basekit-fade))]"
    :class="props.href ? 'hover:bg-elevated/60' : ''"
  >
    <div class="flex items-center gap-2">
      <UIcon v-if="props.icon" :name="props.icon" class="size-4 shrink-0 text-dimmed" />
      <p class="truncate text-xs font-medium text-muted" :title="props.label">
        {{ props.label }}
      </p>
    </div>

    <p class="mt-2 flex items-center gap-1.5 text-2xl font-semibold" :class="valueClass">
      <UIcon v-if="flagged" name="i-lucide-alert-triangle" class="size-4 shrink-0" />
      <template v-if="props.display !== undefined">{{ props.display }}</template>
      <BaseKitNumber v-else :value="props.value" />
    </p>

    <div v-if="$slots.trend" class="mt-2">
      <slot name="trend" />
    </div>

    <p v-if="props.hint" class="mt-1 text-xs text-dimmed">
      {{ props.hint }}
    </p>
  </component>
</template>
