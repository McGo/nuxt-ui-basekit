<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useChartFormat } from '../composables/useChartPalette'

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
 * Screen readers get the final value only, not the forty in between.
 */
const props = withDefaults(defineProps<{
  value: number
  /** Replaces the formatting, e.g. for a currency. */
  format?: (value: number) => string
}>(), {
  format: undefined,
})

const DURATION = 420
const { number } = useChartFormat()
const shown = ref(props.value)
let frame = 0

const write = (value: number) => props.format ? props.format(value) : number(value)
const text = computed(() => write(shown.value))
const final = computed(() => write(props.value))

watch(() => props.value, (to) => {
  cancelAnimationFrame(frame)
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    shown.value = to
    return
  }
  const from = shown.value
  // Whole numbers stay whole on the way, 12.4 tasks do not exist
  const whole = Number.isInteger(from) && Number.isInteger(to)
  const start = performance.now()
  const step = (now: number) => {
    const t = Math.min((now - start) / DURATION, 1)
    const value = from + (to - from) * (1 - (1 - t) ** 3)
    shown.value = t === 1 ? to : whole ? Math.round(value) : value
    if (t < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<template>
  <span data-test="number"><span class="tabular-nums" aria-hidden="true">{{ text }}</span><span class="sr-only">{{ final }}</span></span>
</template>
