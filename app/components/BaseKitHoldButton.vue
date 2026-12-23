<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useBaseKitLabels } from '../composables/useBaseKit'
import type { BaseKitMotion } from '../utils/motion'

/**
 * A button that has to be held before it does anything.
 *
 *   <BaseKitHoldButton label="Hold to delete" icon="i-lucide-trash-2" @confirm="remove" />
 *
 * For the action that must not happen by accident but comes up too often for a
 * dialog. The fill runs from the left while the button is held; letting go
 * early lets it run back and nothing has happened. Leaving the button, Escape
 * and a scroll that starts on it cancel as well.
 *
 * Space and Enter are held the same way. A screen reader or voice control
 * cannot hold: it sends a bare click. That click arms the button, the label
 * asks for a second one, and the second one confirms. A short press with mouse,
 * finger or key never arms, otherwise a double click would be enough.
 *
 * Where the consequences need a sentence of explanation, `useConfirm()` is the
 * better choice: a button has no room for it.
 *
 * Further attributes (`size`, `block`, `disabled`, …) reach the `UButton`.
 */
defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  /** Says that it wants to be held. Defaults to `labels.hold`. */
  label?: string
  icon?: string
  color?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
  /** How long to hold, in milliseconds. */
  duration?: number
}>(), {
  label: '',
  icon: undefined,
  color: 'error',
  duration: 1200,
})

const emit = defineEmits<{ confirm: [] }>()

/** How long an armed button waits for the second click. */
const ARMED_FOR = 5000
/** The browser sends a click after a press; within this time it belongs to it. */
const CLICK_AFTER_PRESS = 500

const labels = useBaseKitLabels()
const status = ref<'idle' | 'holding' | 'armed' | 'done'>('idle')
const text = computed(() => status.value === 'armed' ? labels.value.holdAgain : props.label || labels.value.hold)

let timer: ReturnType<typeof setTimeout> | undefined
let pressEnded = -Infinity

function become(next: typeof status.value, after = 0, then?: () => void): void {
  clearTimeout(timer)
  status.value = next
  if (then) timer = setTimeout(then, after)
}

function finish(): void {
  pressEnded = performance.now()
  become('done', 500, () => become('idle'))
  emit('confirm')
}

function press(): void {
  if (status.value === 'holding' || status.value === 'done') return
  become('holding', props.duration, finish)
}

function release(): void {
  if (status.value === 'holding') become('idle')
  pressEnded = performance.now()
}

function onPointerdown(event: PointerEvent): void {
  if (event.button === 0) press()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && status.value === 'holding') {
    event.stopPropagation()
    release()
    return
  }
  if (event.key !== ' ' && event.key !== 'Enter') return
  event.preventDefault()
  if (!event.repeat) press()
}

function onKeyup(event: KeyboardEvent): void {
  if (event.key === ' ' || event.key === 'Enter') release()
}

function onClick(): void {
  if (status.value === 'holding' || status.value === 'done') return
  if (performance.now() - pressEnded < CLICK_AFTER_PRESS) return
  if (status.value === 'armed') finish()
  else become('armed', ARMED_FOR, () => become('idle'))
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <UButton
    variant="soft"
    v-bind="$attrs"
    :color="color"
    :icon="icon"
    class="basekit-hold"
    :class="`basekit-hold--${status}`"
    :style="{ '--basekit-hold': `${duration}ms` }"
    data-test="hold-button" :data-basekit-motion="motion"
    :data-status="status"
    @pointerdown="onPointerdown"
    @pointerup="release"
    @pointerleave="release"
    @pointercancel="release"
    @keydown="onKeydown"
    @keyup="onKeyup"
    @blur="release"
    @click="onClick"
    @contextmenu.prevent
  >
    <span class="basekit-hold__fill" aria-hidden="true" />
    {{ text }}
  </UButton>
  <!-- Next to the button: screen readers skip live regions inside of one. -->
  <span class="sr-only" role="status" data-test="hold-status">{{ status === 'armed' ? labels.holdAgain : '' }}</span>
</template>

<style scoped>
.basekit-hold {
  position: relative;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  transition: transform calc(200ms * var(--basekit-pace)) var(--basekit-ease-move);
}
.basekit-hold--holding {
  transform: scale(calc(1 - 0.02 * var(--basekit-travel)));
}

/* The text colour, thinned: that fits every colour and variant. */
.basekit-hold__fill {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: currentColor;
  opacity: 0.2;
  clip-path: inset(0 100% 0 0);
  pointer-events: none;
  transition: clip-path calc(260ms * var(--basekit-pace)) var(--basekit-ease), opacity calc(260ms * var(--basekit-fade)) linear;
}
/* Runs at every level: it says how long is left, which is not decoration. */
.basekit-hold--holding .basekit-hold__fill {
  clip-path: inset(0);
  transition: clip-path var(--basekit-hold) linear;
}
.basekit-hold--done .basekit-hold__fill {
  clip-path: inset(0);
  opacity: 0.32;
  transition: opacity calc(120ms * var(--basekit-fade)) linear;
}

</style>
