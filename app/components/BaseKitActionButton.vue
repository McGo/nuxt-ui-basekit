<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useBaseKitLabels } from '../composables/useBaseKit'
import type { BaseKitMotion } from '../utils/motion'

/**
 * A button that says itself that it worked.
 *
 *   <BaseKitActionButton :action="save" />
 *   <BaseKitActionButton :action="send" label="Send" done-label="Sent" icon="i-lucide-send" />
 *
 * Save, wait, saved: the answer appears where the eye already is, instead of
 * in a toast at the edge of the screen. The button turns green, the tick draws
 * itself and one pulse runs off the edge. After `hold` it is back.
 *
 * `action` is a function, not an event, because the button has to know when
 * the work is over. It waits for the returned promise:
 *
 * - it resolves: done, and `done` is emitted.
 * - it resolves to `false`: nothing was done, a failed validation for example.
 *   The button goes back without a word.
 * - it rejects: the button goes back and the error travels on to Vue's error
 *   handler. Showing it is up to the caller.
 *
 * All faces lie on top of each other, so the button is as wide as the longest
 * from the start and nothing next to it moves. The spinner waits a moment: an
 * answer that comes at once goes straight to the tick.
 *
 * Further attributes (`size`, `variant`, `block`, `disabled`, …) reach the
 * `UButton`. When the page moves on after the action, a plain `UButton` is
 * enough, because nobody sees the confirmation.
 */
defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  action: () => unknown
  /** Defaults to `labels.save`. */
  label?: string
  /** Defaults to `labels.saved`. */
  doneLabel?: string
  icon?: string
  color?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
  /** How long the confirmation stays, in milliseconds. */
  hold?: number
}>(), {
  label: '',
  doneLabel: '',
  icon: '',
  color: 'primary',
  hold: 1800,
})

const emit = defineEmits<{ done: [] }>()

const labels = useBaseKitLabels()
const idleText = computed(() => props.label || labels.value.save)
const doneText = computed(() => props.doneLabel || labels.value.saved)

const status = ref<'idle' | 'pending' | 'done'>('idle')
let timer: ReturnType<typeof setTimeout> | undefined
let gone = false

async function run(): Promise<void> {
  // Ignored rather than `disabled`: a disabled button loses the focus.
  if (status.value === 'pending') return

  clearTimeout(timer)
  status.value = 'pending'
  let worked = false
  try {
    worked = await props.action() !== false
  }
  finally {
    if (!worked) status.value = 'idle'
  }
  if (!worked || gone) return

  status.value = 'done'
  timer = setTimeout(() => { status.value = 'idle' }, props.hold)
  emit('done')
}

onBeforeUnmount(() => {
  gone = true
  clearTimeout(timer)
})
</script>

<template>
  <UButton
    v-bind="$attrs"
    :color="status === 'done' ? 'success' : color"
    class="basekit-action"
    :class="`basekit-action--${status}`"
    :aria-busy="status === 'pending'"
    data-test="action-button" :data-basekit-motion="motion"
    :data-status="status"
    @click="run"
  >
    <span v-if="status === 'done'" class="basekit-action__ring" aria-hidden="true" data-test="action-ring" />
    <span class="basekit-action__faces">
      <span class="basekit-action__face basekit-action__face--idle" :aria-hidden="status === 'done'">
        <UIcon v-if="icon" :name="icon" class="size-[1.25em] shrink-0" />
        {{ idleText }}
      </span>
      <span class="basekit-action__face basekit-action__face--pending" aria-hidden="true">
        <!-- Drawn, not a `UIcon`: that is a masked square, and at this size its edges flash up while it turns. -->
        <svg class="basekit-action__spinner animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      </span>
      <span class="basekit-action__face basekit-action__face--done" :aria-hidden="status !== 'done'">
        <svg class="basekit-action__tick" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M4.5 10.6l3.6 3.5 7.4-8" pathLength="1" />
        </svg>
        {{ doneText }}
      </span>
    </span>
  </UButton>
  <!-- Next to the button: screen readers skip live regions inside of one. -->
  <span class="sr-only" role="status" data-test="action-status">{{ status === 'done' ? doneText : '' }}</span>
</template>

<style scoped>
.basekit-action {
  position: relative;
}
.basekit-action__faces {
  display: inline-grid;
  align-items: center;
  justify-items: center;
}
.basekit-action__face {
  display: inline-flex;
  grid-area: 1 / 1;
  align-items: center;
  gap: 0.375em;
  white-space: nowrap;
  opacity: 0;
  transform: scale(calc(1 - 0.15 * var(--basekit-travel)));
  filter: blur(calc(4px * min(var(--basekit-travel), 1)));
  transition:
    opacity calc(220ms * var(--basekit-fade)) var(--basekit-ease),
    transform calc(220ms * var(--basekit-pace)) var(--basekit-ease-move),
    filter calc(220ms * var(--basekit-pace)) var(--basekit-ease);
}
.basekit-action--idle .basekit-action__face--idle,
.basekit-action--pending .basekit-action__face--pending,
.basekit-action--done .basekit-action__face--done {
  opacity: 1;
  transform: none;
  filter: none;
}
/* An answer within this time never shows the spinner. */
.basekit-action--pending .basekit-action__face {
  transition-delay: 150ms;
}

.basekit-action__spinner,
.basekit-action__tick {
  width: 1.25em;
  height: 1.25em;
  flex-shrink: 0;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.basekit-action--done .basekit-action__tick path {
  stroke-dasharray: 1;
  animation: basekit-action-tick calc(320ms * var(--basekit-pace)) var(--basekit-ease) calc(120ms * var(--basekit-pace)) backwards;
}
@keyframes basekit-action-tick {
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
}

.basekit-action--done {
  animation: basekit-action-give calc(360ms * var(--basekit-pace)) var(--basekit-ease);
}
@keyframes basekit-action-give {
  0% { transform: scale(calc(1 - 0.03 * var(--basekit-travel))); }
  45% { transform: scale(calc(1 + 0.035 * var(--basekit-travel))); }
  100% { transform: scale(1); }
}

/* A shadow rather than a scaled border: on a wide button scaling would run
   further sideways than up. */
.basekit-action__ring {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  animation: basekit-action-ring calc(650ms * var(--basekit-pace)) ease-out;
}
@keyframes basekit-action-ring {
  from { box-shadow: 0 0 0 0 var(--basekit-check); opacity: 0.5; }
  to { box-shadow: 0 0 0 calc(10px * var(--basekit-travel)) var(--basekit-check); opacity: 0; }
}
</style>
