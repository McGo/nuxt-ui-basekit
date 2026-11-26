<script setup lang="ts">
/**
 * A trend in a line, small enough to sit under a number — "normal, or did
 * something just break out?".
 *
 * It answers the course, not the amount: there is no axis and no grid, the
 * number beside it says how much. That is also why it carries one series only.
 * Two lines this small cannot be compared, they can only be confused; a
 * comparison belongs in `BaseKitChartColumns`.
 *
 * `null` is a gap, not a zero. A player that sent nothing for an hour did not
 * run at 0 °C, and a line dropping to the floor would claim exactly that.
 *
 * The last point gets a dot: it is the value of the tile the line sits in.
 * An optional threshold is a dashed line, not a colour change — red belongs to
 * states (`BaseKitChartStrip`), and a line that turns red halfway through
 * would read as one.
 */
import { computed } from 'vue'
import { baseKitChartColor, useChartFormat } from '../../composables/useChartPalette'
import { useChartWidth } from '../../composables/useChartWidth'
import { useBaseKitLabels } from '../../composables/useBaseKit'

const props = withDefaults(defineProps<{
  points: (number | null)[]
  /** Fixed scale, e.g. 0–100 for a percentage; otherwise taken from the data. */
  min?: number
  max?: number
  /** Dashed reference line, e.g. a temperature limit. */
  threshold?: number
  height?: number
  /** Formats values in the accessible summary. */
  formatValue?: (value: number) => string
  ariaLabel?: string
}>(), {
  min: undefined,
  max: undefined,
  threshold: undefined,
  height: 28,
  formatValue: undefined,
  ariaLabel: undefined,
})

const { number } = useChartFormat()
const labels = useBaseKitLabels()
const { el, width } = useChartWidth(160)
const fmt = (v: number) => (props.formatValue ? props.formatValue(v) : number(v))

const PAD = 3
const color = baseKitChartColor(0)

const values = computed(() => props.points.filter((p): p is number => p !== null && Number.isFinite(p)))

const scale = computed(() => {
  const data = values.value
  const extra = props.threshold !== undefined ? [props.threshold] : []
  let lo = props.min ?? Math.min(...data, ...extra)
  let hi = props.max ?? Math.max(...data, ...extra)
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) {
    lo = 0
    hi = 1
  }
  if (hi === lo) {
    hi = lo + 1
  }
  return { lo, hi }
})

function x(index: number): number {
  const n = Math.max(1, props.points.length - 1)
  return PAD + (index / n) * (width.value - 2 * PAD)
}
function y(value: number): number {
  const { lo, hi } = scale.value
  const ratio = (Math.min(hi, Math.max(lo, value)) - lo) / (hi - lo)
  return props.height - PAD - ratio * (props.height - 2 * PAD)
}

/** One path per unbroken run; a gap starts a new `M`. */
const path = computed(() => {
  let d = ''
  let open = false
  props.points.forEach((p, i) => {
    if (p === null || !Number.isFinite(p)) {
      open = false
      return
    }
    d += `${open ? 'L' : 'M'} ${x(i).toFixed(1)} ${y(p).toFixed(1)} `
    open = true
  })
  return d.trim()
})

const last = computed(() => {
  for (let i = props.points.length - 1; i >= 0; i--) {
    const p = props.points[i]
    if (p !== null && p !== undefined && Number.isFinite(p)) return { index: i, value: p }
  }
  return null
})

const summary = computed(() => {
  if (!values.value.length) return labels.value.chartNoData
  const parts = [
    `${labels.value.chartLast}: ${fmt(last.value!.value)}`,
    `${labels.value.chartMin}: ${fmt(Math.min(...values.value))}`,
    `${labels.value.chartMax}: ${fmt(Math.max(...values.value))}`,
  ]
  return [props.ariaLabel, ...parts].filter(Boolean).join(', ')
})
</script>

<template>
  <div ref="el" class="w-full">
    <svg
      :width="width"
      :height="props.height"
      :viewBox="`0 0 ${width} ${props.height}`"
      role="img"
      :aria-label="summary"
      class="block max-w-full overflow-visible"
    >
      <line
        v-if="props.threshold !== undefined"
        :x1="PAD"
        :x2="width - PAD"
        :y1="y(props.threshold)"
        :y2="y(props.threshold)"
        stroke="var(--basekit-chart-axis)"
        stroke-width="1"
        stroke-dasharray="3 3"
        data-threshold
      />
      <path
        v-if="path"
        :d="path"
        fill="none"
        :stroke="color"
        stroke-width="1.5"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
      <circle
        v-if="last"
        :cx="x(last.index)"
        :cy="y(last.value)"
        r="2.5"
        :fill="color"
        stroke="var(--basekit-chart-surface)"
        stroke-width="1.5"
        data-last
      />
    </svg>
  </div>
</template>
