<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { motionAt, type BaseKitMotion } from '../utils/motion'

/**
 * A scroll area that gives way at its ends and springs back.
 *
 *   <BaseKitRubberBand class="h-80">…</BaseKitRubberBand>
 *
 * A list that stops dead leaves open whether it is at its end or stuck. Giving
 * way answers that: the gesture arrived, there is just nothing more.
 *
 * Safari does this by itself, on the phone and on the Mac, and there the
 * component keeps out of it. It fills in for the other browsers, with touch,
 * trackpad and wheel. At the levels `none` and `light` it is an ordinary scroll area.
 *
 * Together with `BaseKitPullToRefresh` both would answer the pull at the top.
 * Give it `edges="end"` there.
 *
 * The component is the scroll container itself and needs a height. The page
 * behind it does not scroll along once an end is reached.
 */
const props = withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  edges?: 'both' | 'start' | 'end'
}>(), {
  edges: 'both',
})

const root = useTemplateRef<HTMLElement>('root')
/** How far the content is pulled away from its end: down is positive. */
const offset = ref(0)
const held = ref(false)

/** Position of the finger when the end was reached. */
let anchor: number | null = null
let lastY = 0
let wheel = 0
let settle: ReturnType<typeof setTimeout> | undefined

/** The further, the harder. Approaches the height of the area, never reaches it. */
function give(distance: number): number {
  const height = root.value?.clientHeight || 1
  return Math.sign(distance) * (1 - 1 / (Math.abs(distance) * 0.55 * travel / height + 1)) * height
}

let travel = 1
/** Is there nothing left in this direction? `down`: the content moves down. */
function atEnd(down: boolean): boolean {
  const el = root.value!
  if (down) return props.edges !== 'end' && el.scrollTop <= 0
  return props.edges !== 'start' && el.scrollTop + el.clientHeight >= el.scrollHeight - 1
}

function release(): void {
  anchor = null
  wheel = 0
  held.value = false
  offset.value = 0
}

function onStart(event: TouchEvent): void {
  release()
  travel = motionAt(root.value).travel
  lastY = event.touches[0]!.clientY
}

function onMove(event: TouchEvent): void {
  if (!travel) return
  if (event.touches.length !== 1) return release()
  const y = event.touches[0]!.clientY
  if (anchor === null && y !== lastY && atEnd(y > lastY)) anchor = lastY
  lastY = y
  if (anchor === null) return

  const distance = y - anchor
  // Back past the starting point: ordinary scrolling again
  if (distance === 0 || !atEnd(distance > 0)) return release()
  if (event.cancelable) event.preventDefault()
  held.value = true
  offset.value = give(distance)
}

function onWheel(event: WheelEvent): void {
  if (event.ctrlKey || !event.deltaY || !atEnd(event.deltaY < 0)) return
  if (!held.value) travel = motionAt(root.value).travel
  if (!travel) return
  // Fades on its own as the momentum of a trackpad does
  wheel = wheel * 0.85 - event.deltaY * 0.4
  held.value = true
  offset.value = give(wheel)
  clearTimeout(settle)
  settle = setTimeout(release, 90)
}

onMounted(() => {
  const el = root.value!
  const native = 'GestureEvent' in window
  if (native) return
  el.addEventListener('touchstart', onStart, { passive: true })
  el.addEventListener('touchmove', onMove, { passive: false })
  el.addEventListener('touchend', release)
  el.addEventListener('touchcancel', release)
  el.addEventListener('wheel', onWheel, { passive: true })
})
// The listeners go with the element
onBeforeUnmount(() => clearTimeout(settle))
</script>

<template>
  <div ref="root" class="basekit-rubber" tabindex="0" data-test="rubber-band" :data-basekit-motion="motion">
    <div
      class="basekit-rubber__content" :class="{ 'basekit-rubber__content--held': held }"
      :style="{ transform: offset ? `translateY(${offset.toFixed(1)}px)` : undefined }" data-test="rubber-content"
    >
      <slot />
    </div>
  </div>
</template>

<style scoped>
.basekit-rubber {
  overflow-y: auto;
  overscroll-behavior: contain;
}
.basekit-rubber:focus-visible {
  outline: 2px solid var(--basekit-accent);
  outline-offset: -2px;
}
.basekit-rubber__content {
  transition: transform calc(520ms * var(--basekit-pace)) var(--basekit-ease);
}
.basekit-rubber__content--held {
  transition: transform calc(60ms * var(--basekit-pace)) linear;
}
</style>
