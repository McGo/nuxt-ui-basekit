<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useTemplateRef } from 'vue'
import type { BaseKitMotion } from '../utils/motion'

/**
 * A button that turns into the progress of what it started.
 *
 *   <BaseKitProgressButton
 *     label="Upload" icon="i-lucide-arrow-up" done-label="Open file"
 *     :action="report => upload(file, { onProgress: e => report(e.loaded / e.total * 100) })"
 *     @open="show(file)"
 *   />
 *
 * For uploads, exports and imports: long enough that a spinner says too little.
 * The button flattens into a bar in the same place. `action` gets a function
 * that takes the percentage; as long as it has not been called, the bar runs
 * without a number.
 *
 * With `doneLabel` the bar becomes a button again that leads to the result and
 * emits `open`. Without it the first button comes back. A rejection brings the
 * first button back too and goes on to Vue's error handler. Resolving with
 * `false` does the same without an error, for a cancelled upload.
 *
 * For an answer within a second or two there is `BaseKitActionButton`.
 *
 * It is as wide as its container allows, 18 rem at most; a `max-w-*` class
 * changes that.
 */
const props = withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  action: (report: (percent: number) => void) => unknown
  label: string
  icon?: string
  doneLabel?: string
  doneIcon?: string
  color?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
  disabled?: boolean
}>(), {
  icon: undefined,
  doneLabel: '',
  doneIcon: 'i-lucide-arrow-up-right',
  color: 'primary',
})

const emit = defineEmits<{ done: [], open: [] }>()

/** The full bar stands for a moment, or nobody sees that it got there. */
const FULL = 350

const status = ref<'idle' | 'running' | 'done'>('idle')
const percent = ref<number | null>(null)
const root = useTemplateRef<HTMLElement>('root')
/** Width of the button, from which the bar grows and to which it returns. */
const start = ref(0)
const ground = computed(() => props.color === 'neutral' ? 'var(--ui-bg-inverted)' : `var(--ui-${props.color})`)
let gone = false

function measure(): void {
  start.value = root.value?.querySelector<HTMLElement>('[data-test="progress-button"]')?.offsetWidth ?? 0
}

async function click(): Promise<void> {
  if (status.value === 'running') return
  if (status.value === 'done') { emit('open'); return }

  measure()
  percent.value = null
  status.value = 'running'
  let worked = false
  try {
    worked = await props.action((value) => { percent.value = Math.min(100, Math.max(0, value)) }) !== false
  }
  finally {
    if (!worked) status.value = 'idle'
  }
  if (!worked) return
  percent.value = 100
  emit('done')
  await new Promise(resolve => setTimeout(resolve, FULL))
  if (!gone) status.value = props.doneLabel ? 'done' : 'idle'
}

/** Back to the first button, for the next file. */
function reset(): void {
  if (status.value === 'done') status.value = 'idle'
}

onBeforeUnmount(() => { gone = true })
defineExpose({ reset })
</script>

<template>
  <div
    ref="root" class="basekit-progress" :class="`basekit-progress--${status}`"
    :style="{ '--basekit-progress-start': `${start}px`, '--basekit-progress-ground': ground }"
    data-test="progress" :data-basekit-motion="motion" :data-status="status"
  >
    <span class="basekit-progress__track" aria-hidden="true">
      <span
        class="basekit-progress__fill" :class="{ 'basekit-progress__fill--unknown': percent === null }"
        :style="{ transform: percent === null ? undefined : `scaleX(${percent / 100})` }"
      />
    </span>
    <!-- Stays in the page while it runs, so that the focus stays as well. -->
    <UButton
      class="basekit-progress__button" :color="color" :disabled="disabled"
      :icon="status === 'done' ? undefined : icon" :trailing-icon="status === 'done' ? doneIcon : undefined"
      :aria-disabled="status === 'running' || undefined"
      data-test="progress-button" @click="click"
    >{{ status === 'done' ? doneLabel : label }}</UButton>
    <span
      v-if="status === 'running'" class="basekit-progress__percent" role="progressbar" :aria-label="label"
      aria-valuemin="0" aria-valuemax="100" :aria-valuenow="percent === null ? undefined : Math.round(percent)"
    >{{ percent === null ? '' : `${Math.round(percent)} %` }}</span>
  </div>
</template>

<style scoped>
@layer components {
  .basekit-progress { max-width: 18rem; }
}
.basekit-progress {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
}
.basekit-progress__button {
  position: relative;
  transition: opacity calc(160ms * var(--basekit-fade)) linear calc(160ms * var(--basekit-pace));
}
.basekit-progress--running .basekit-progress__button {
  opacity: 0;
  pointer-events: none;
  transition: opacity calc(90ms * var(--basekit-fade)) linear;
}

/* Lies under the button in its colour and size, then flattens. */
.basekit-progress__track {
  position: absolute;
  top: 50%;
  left: 0;
  width: var(--basekit-progress-start);
  height: 100%;
  overflow: clip;
  border-radius: calc(var(--ui-radius) * 1.5);
  background: var(--basekit-progress-ground);
  opacity: 0;
  transform: translateY(-50%);
  transition:
    width calc(380ms * var(--basekit-pace)) var(--basekit-ease),
    height calc(380ms * var(--basekit-pace)) var(--basekit-ease),
    background-color calc(260ms * var(--basekit-fade)) linear,
    opacity 0ms linear calc(380ms * var(--basekit-pace));
}
.basekit-progress--running .basekit-progress__track {
  width: calc(100% - 3.5rem);
  height: 0.375rem;
  background: var(--ui-bg-accented);
  opacity: 1;
  transition-delay: 0ms;
}
.basekit-progress__fill {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--basekit-progress-ground);
  opacity: 0;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform calc(260ms * var(--basekit-pace)) ease-out, opacity calc(160ms * var(--basekit-fade)) linear;
}
.basekit-progress--running .basekit-progress__fill {
  opacity: 1;
}
/* Where nothing travels it is a still, pale bar: at work, without a claim how far. */
.basekit-progress--running .basekit-progress__fill--unknown {
  opacity: 0.4;
  transform: none;
  animation: basekit-progress-unknown calc(1400ms * min(var(--basekit-pace), 1)) ease-in-out infinite;
}
@keyframes basekit-progress-unknown {
  from { opacity: 1; transform: translateX(-40%) scaleX(0.4); }
  to { opacity: 1; transform: translateX(100%) scaleX(0.4); }
}
.basekit-progress__percent {
  position: absolute;
  right: 0;
  color: var(--ui-text-muted);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}
</style>
