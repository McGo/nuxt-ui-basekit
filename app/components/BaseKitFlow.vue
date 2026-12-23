<script setup lang="ts">
import type { BaseKitMotion } from '../utils/motion'

/**
 * A list whose rows arrive, leave and change places instead of jumping.
 *
 *   <BaseKitFlow tag="ul" class="space-y-2">
 *     <li v-for="t in tasks" :key="t.id">…</li>
 *   </BaseKitFlow>
 *
 * For lists that change while somebody looks at them: a filter, a new sort
 * order, a row arriving over a socket. The eye can then follow where its row
 * went. The first render does not move — that is `BaseKitReveal`'s job, and
 * both at once would be one entrance too many.
 *
 * Every child needs a `:key` that belongs to the record. With the index as key
 * nothing moves, the rows merely swap their content.
 *
 * Works in a grid and, with `tag="tbody"`, in a table. A table row cannot be
 * taken out of the flow to fade on its own, so there it goes at once and the
 * rows below close the gap.
 */
withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  /** Rendered element. */
  tag?: string
}>(), {
  tag: 'div',
})

type Box = { left: number, top: number, width: number, height: number }
let boxes: Map<Element, Box> | undefined

/**
 * Where every row stood before the change. Rows leave one by one, and each that
 * has been taken out of the flow already moves the ones behind it — measured
 * one at a time, the second would start from the wrong place. The update runs
 * in one go, so the measurements are dropped right after it.
 */
function measure(el: HTMLElement): Box {
  if (!boxes) {
    boxes = new Map()
    for (const row of (el.parentElement?.children ?? []) as Iterable<HTMLElement>) {
      boxes.set(row, { left: row.offsetLeft, top: row.offsetTop, width: row.offsetWidth, height: row.offsetHeight })
    }
    queueMicrotask(() => { boxes = undefined })
  }
  return boxes.get(el) ?? { left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight }
}

/**
 * A leaving element is positioned absolutely so that its neighbours can move up
 * right away. Without its measurements it would collapse to its content and
 * land in the corner.
 */
function pin(node: Element) {
  const el = node as HTMLElement
  if (el.tagName === 'TR') {
    el.style.display = 'none'
    return
  }
  const { left, top, width, height } = measure(el)
  Object.assign(el.style, {
    position: 'absolute',
    margin: '0',
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
  })
}
</script>

<template>
  <TransitionGroup :tag="tag" name="basekit-flow" class="basekit-flow" data-test="flow" :data-basekit-motion="motion" @before-leave="pin">
    <slot />
  </TransitionGroup>
</template>

<!-- Not scoped: the children belong to the caller and carry no scope of this file. -->
<style>
.basekit-flow {
  position: relative;
}
.basekit-flow-move {
  transition: transform calc(var(--basekit-motion) * var(--basekit-pace)) var(--basekit-ease-move);
}
.basekit-flow-enter-active {
  transition: opacity calc(var(--basekit-motion) * var(--basekit-fade)) var(--basekit-ease), transform calc(var(--basekit-motion) * var(--basekit-pace)) var(--basekit-ease-move);
}
.basekit-flow-leave-active {
  pointer-events: none;
  transition: opacity calc(160ms * var(--basekit-fade)) linear;
}
.basekit-flow-enter-from {
  opacity: 0;
  transform: translateY(calc(var(--basekit-rise) * var(--basekit-travel)));
}
.basekit-flow-leave-to {
  opacity: 0;
}
</style>
