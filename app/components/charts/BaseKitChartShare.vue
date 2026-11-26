<script setup lang="ts">
/**
 * A flat share bar for a table row — the number stands in the cell, the bar
 * says how it compares.
 *
 * The small sibling of `BaseKitChartMeter`: same idea, a part of a whole, but
 * without the big figure, because inside a table the figure is already there.
 * The whole is either a real one (granted days, a quota) or the largest value
 * of the column; both are honest as long as every row uses the same one.
 *
 * An optional second segment (`rest`) sits behind the first in the muted
 * colour — "online next to offline" reads as context, not as an alarm. If the
 * rest is a problem, say so in the cell, not through red in a bar.
 *
 * Not for a single value without neighbours: one bar in one row compares with
 * nothing.
 */
import { computed } from 'vue'
import { baseKitChartColor, useChartFormat } from '../../composables/useChartPalette'

const props = withDefaults(defineProps<{
  value: number
  max: number
  rest?: number
  /** Accessible name; the visible number is the cell's job. */
  label?: string
}>(), {
  rest: 0,
  label: undefined,
})

const { percent } = useChartFormat()
const clamp = (v: number) => Math.max(0, Math.min(1, v))
const first = computed(() => (props.max > 0 ? clamp(props.value / props.max) : 0))
const second = computed(() => (props.max > 0 ? clamp(props.rest / props.max) : 0))
const color = baseKitChartColor(0)
const aria = computed(() => [props.label, percent(props.value, props.max)].filter(Boolean).join(': '))
</script>

<template>
  <div
    class="flex h-1.5 w-full min-w-12 overflow-hidden rounded-full bg-elevated"
    role="meter"
    :aria-valuenow="props.value"
    :aria-valuemin="0"
    :aria-valuemax="props.max"
    :aria-label="aria"
  >
    <div class="h-full" :style="{ width: `${first * 100}%`, backgroundColor: color }" data-value />
    <div
      v-if="second > 0"
      class="h-full"
      :style="{ width: `${Math.min(second, 1 - first) * 100}%`, backgroundColor: 'var(--basekit-chart-muted)' }"
      data-rest
    />
  </div>
</template>
