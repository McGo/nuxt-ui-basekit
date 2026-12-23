<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import { useChartFormat } from '../composables/useChartPalette'
import { motionAt, type BaseKitMotion } from '../utils/motion'

/**
 * A number that runs to its new value instead of being replaced.
 *
 *   <BaseKitNumber :value="total" /> tasks
 *
 * It shows direction: after a filter, "48 → 12" reads as fewer, where a swapped
 * digit reads as nothing at all. Only on a change, never on the first render —
 * a page that counts up from zero each time it opens makes people wait for a
 * number it already knows.
 *
 * `variant="roll"` turns the digits like an odometer: only those that change
 * move, each straight to its new place. For a single large figure that is
 * looked at. In a sentence or a table the quiet `count` is enough.
 *
 * Screen readers get the final value only, not the forty in between.
 */
const props = withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  value: number
  /** Replaces the formatting, e.g. for a currency. */
  format?: (value: number) => string
  variant?: 'count' | 'roll'
}>(), {
  format: undefined,
  variant: 'count',
})

const DURATION = 420
const { number } = useChartFormat()
const root = useTemplateRef<HTMLElement>('root')
const shown = ref(props.value)
let frame = 0

const write = (value: number) => props.format ? props.format(value) : number(value)
const text = computed(() => write(shown.value))
const final = computed(() => write(props.value))

/** Counted from the right, so the ones stay the ones when a digit is added. */
const places = computed(() => [...final.value].map((char, i, all) => ({ char, key: all.length - i, digit: /[0-9]/.test(char) ? Number(char) : null })))
/** Digits that join later roll in, those of the first render stand. */
const rolled = ref(false)

watch(() => props.value, (to) => {
  cancelAnimationFrame(frame)
  rolled.value = true
  const duration = props.variant === 'roll' ? 0 : DURATION * motionAt(root.value).pace
  if (!duration) {
    shown.value = to
    return
  }
  const from = shown.value
  // Whole numbers stay whole on the way, 12.4 tasks do not exist
  const whole = Number.isInteger(from) && Number.isInteger(to)
  const start = performance.now()
  const step = (now: number) => {
    const t = Math.min((now - start) / duration, 1)
    const value = from + (to - from) * (1 - (1 - t) ** 3)
    shown.value = t === 1 ? to : whole ? Math.round(value) : value
    if (t < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<template>
  <span ref="root" data-test="number" :data-basekit-motion="motion"><span
    v-if="variant === 'roll'" class="basekit-number tabular-nums" :class="{ 'basekit-number--rolled': rolled }" aria-hidden="true"
  ><span v-for="p in places" :key="`${p.key}-${p.digit === null}`" class="basekit-number__place"><span :class="{ invisible: p.digit !== null }">{{ p.char }}</span><span v-if="p.digit !== null" class="basekit-number__window"><span class="basekit-number__strip" :style="{ '--basekit-digit': p.digit }"><span v-for="n in 10" :key="n">{{ n - 1 }}</span></span></span></span></span><span v-else class="tabular-nums" aria-hidden="true">{{ text }}</span><span class="sr-only">{{ final }}</span></span>
</template>

<style scoped>
.basekit-number {
  white-space: pre;
}
/* The digit in the flow gives width and baseline, visible is the strip. */
.basekit-number__place {
  position: relative;
  display: inline-block;
}
.basekit-number__window {
  position: absolute;
  inset: 0;
  overflow: clip;
  mask-image: linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent);
}
.basekit-number__strip {
  display: block;
  transform: translateY(calc(var(--basekit-digit) * -10%));
  transition: transform calc(700ms * var(--basekit-pace)) var(--basekit-ease);
}
.basekit-number__strip > span {
  display: block;
}
@starting-style {
  .basekit-number--rolled .basekit-number__strip {
    transform: translateY(0);
  }
}
</style>
