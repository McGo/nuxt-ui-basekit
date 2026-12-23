<script setup lang="ts">
/**
 * States over time as one horizontal strip — "when was what?": availability,
 * a display switched on or off, a plan that was current or behind.
 *
 * States are not series. A series colour says *which* line; a state colour
 * says *how it was*, and has to mean the same everywhere. That is why the
 * strip draws from its own set, `--basekit-state-*`, validated as a set like
 * the series colours. And why "no data" is hatched rather than grey: grey
 * would read as "off", and not knowing is not the same as being off.
 *
 * Time between segments that nobody covered counts as "no data" too, so the
 * strip never claims more than it knows.
 *
 * Every segment is reachable by keyboard and reads out start, end, duration
 * and state. The table view of `BaseKitChartFigure` lists the same segments.
 */
import { computed, ref } from 'vue'
import { useChartFormat } from '../../composables/useChartPalette'
import { useChartWidth } from '../../composables/useChartWidth'
import { useBaseKit, useBaseKitLabels } from '../../composables/useBaseKit'

export type BaseKitStripState = 'ok' | 'warn' | 'error' | 'none'

interface StripSegment {
  start: string
  end: string
  state: BaseKitStripState
  /** Extra word in the tooltip, e.g. the kind of an incident. */
  label?: string
}

const props = withDefaults(defineProps<{
  from: string
  to: string
  segments: StripSegment[]
  /** Day marks under the strip; without them, only the two ends. */
  ticks?: 'day' | 'none'
  /** 8 px for a table row, no axis. */
  compact?: boolean
  ariaLabel?: string
}>(), {
  ticks: 'day',
  compact: false,
  ariaLabel: undefined,
})

const config = useBaseKit()
const labels = useBaseKitLabels()
const { duration } = useChartFormat()
const { el, width } = useChartWidth(480)

const height = computed(() => (props.compact ? 8 : 16))
const AXIS = 16
const span = computed(() => {
  const a = Date.parse(props.from)
  const b = Date.parse(props.to)
  return { a, b, len: Math.max(1, b - a) }
})

const x = (ms: number) => ((Math.min(span.value.b, Math.max(span.value.a, ms)) - span.value.a) / span.value.len) * width.value

/** Segments clipped to the range and sorted; holes filled with `none`. */
const filled = computed(() => {
  const list = props.segments
    .map(s => ({ ...s, s: Math.max(span.value.a, Date.parse(s.start)), e: Math.min(span.value.b, Date.parse(s.end)) }))
    .filter(s => Number.isFinite(s.s) && Number.isFinite(s.e) && s.e > s.s)
    .sort((p, q) => p.s - q.s)
  const out: (StripSegment & { s: number, e: number })[] = []
  let cursor = span.value.a
  for (const seg of list) {
    if (seg.s > cursor) out.push({ start: new Date(cursor).toISOString(), end: new Date(seg.s).toISOString(), state: 'none', s: cursor, e: seg.s })
    const s = Math.max(seg.s, cursor)
    if (seg.e > s) out.push({ ...seg, s })
    cursor = Math.max(cursor, seg.e)
  }
  if (cursor < span.value.b) out.push({ start: new Date(cursor).toISOString(), end: props.to, state: 'none', s: cursor, e: span.value.b })
  return out
})

const fill = (state: BaseKitStripState) => (state === 'none' ? 'url(#basekit-strip-none)' : `var(--basekit-state-${state})`)

const when = (ms: number) => new Intl.DateTimeFormat(config.value.locale, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(ms)
const day = (ms: number) => new Intl.DateTimeFormat(config.value.locale, { day: '2-digit', month: '2-digit' }).format(ms)

function readout(seg: StripSegment & { s: number, e: number }): string {
  const state = labels.value.chartStates[seg.state]
  return `${when(seg.s)} – ${when(seg.e)}, ${duration((seg.e - seg.s) / 1000)}: ${state}${seg.label ? ` (${seg.label})` : ''}`
}

const dayTicks = computed(() => {
  if (props.compact || props.ticks !== 'day') return []
  const days = span.value.len / 86400000
  const every = days > 14 ? 7 : days > 7 ? 2 : 1
  const start = new Date(span.value.a)
  start.setHours(0, 0, 0, 0)
  const out: { x: number, text: string }[] = []
  for (let t = start.getTime() + 86400000, i = 0; t < span.value.b; t += 86400000, i++) {
    if (i % every === 0) out.push({ x: x(t), text: day(t) })
  }
  return out
})

const active = ref<number | null>(null)
const tip = computed(() => (active.value === null ? null : filled.value[active.value] ?? null))
</script>

<template>
  <div ref="el" class="relative w-full">
    <svg
      :width="width"
      :height="height + (dayTicks.length ? AXIS : 0)"
      role="group"
      :aria-label="props.ariaLabel"
      class="block max-w-full overflow-visible"
    >
      <defs>
        <pattern id="basekit-strip-none" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="4" height="4" fill="var(--basekit-chart-surface)" />
          <line x1="0" y1="0" x2="0" y2="4" stroke="var(--basekit-chart-muted)" stroke-width="1.5" />
        </pattern>
      </defs>
      <rect
        v-for="(seg, i) in filled"
        :key="i"
        :x="x(seg.s)"
        y="0"
        :width="Math.max(1, x(seg.e) - x(seg.s))"
        :height="height"
        :fill="fill(seg.state)"
        :data-state="seg.state"
        :opacity="active === null || active === i ? 1 : 0.55"
        tabindex="0"
        role="button"
        :aria-label="readout(seg)"
        class="outline-none transition-opacity duration-[calc(150ms*var(--basekit-fade))]"
        @pointerenter="active = i"
        @pointerleave="active = null"
        @focus="active = i"
        @blur="active = null"
      />
      <g v-for="tick in dayTicks" :key="tick.x">
        <line :x1="tick.x" :x2="tick.x" :y1="height" :y2="height + 4" stroke="var(--basekit-chart-axis)" />
        <text :x="tick.x" :y="height + 14" text-anchor="middle" fill="currentColor" class="text-dimmed text-[10px]">{{ tick.text }}</text>
      </g>
    </svg>
    <div
      v-if="tip"
      class="pointer-events-none absolute z-10 w-max -translate-x-1/2 rounded-md border border-default bg-default px-2 py-1 text-xs shadow-lg"
      :style="{ left: `${Math.min(Math.max((x(tip.s) + x(tip.e)) / 2, 90), width - 90)}px`, top: `${height + 4}px` }"
    >
      <p class="font-medium text-highlighted">{{ labels.chartStates[tip.state] }}<span v-if="tip.label" class="font-normal text-muted"> · {{ tip.label }}</span></p>
      <p class="tabular-nums text-muted">{{ when(tip.s) }} – {{ when(tip.e) }}</p>
    </div>
  </div>
</template>
