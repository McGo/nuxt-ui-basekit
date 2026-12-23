<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import type { BaseKitMotion } from '../utils/motion'

/**
 * Exchanges one piece of content for another in the same place.
 *
 *   <BaseKitSwap :id="editing ? 'form' : 'text'">
 *     <MyForm v-if="editing" />
 *     <p v-else>…</p>
 *   </BaseKitSwap>
 *
 * Reading and editing, list and cards, step two and step three. The old
 * content fades, the height moves to that of the new one, the new one fades in
 * — so what stands below slides instead of jumping.
 *
 * `id` names what is shown. As long as it stays the same nothing moves,
 * however much changes inside.
 *
 * The height is fixed only during the change and given back afterwards. While
 * it runs it is watched, because content that loads something first is empty at
 * the moment it appears.
 */
defineProps<{ motion?: BaseKitMotion, id: string | number }>()

const box = ref<HTMLElement | null>(null)
const changing = ref(false)
let observer: ResizeObserver | undefined

function hold() {
  changing.value = true
  if (box.value) box.value.style.height = `${box.value.offsetHeight}px`
}

function follow(node: Element) {
  const el = node as HTMLElement
  const apply = () => { if (box.value) box.value.style.height = `${el.offsetHeight}px` }
  // One frame later, so that the held height has been painted to move away from
  requestAnimationFrame(apply)
  if (typeof ResizeObserver === 'undefined') return
  observer = new ResizeObserver(apply)
  observer.observe(el)
}

function release() {
  observer?.disconnect()
  observer = undefined
  changing.value = false
  if (box.value) box.value.style.height = ''
}

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="box" class="basekit-swap" :class="{ 'basekit-swap--changing': changing }" data-test="swap" :data-basekit-motion="motion">
    <Transition name="basekit-swap" mode="out-in" @before-leave="hold" @enter="follow" @after-enter="release" @enter-cancelled="release">
      <div :key="id" class="basekit-swap__item"><slot /></div>
    </Transition>
  </div>
</template>

<style scoped>
.basekit-swap {
  transition: height calc(320ms * var(--basekit-pace)) var(--basekit-ease);
}
/* Cut off below while the height is still on its way, or the new content lies
   over what follows. Not sideways and not afterwards: focus rings and shadows
   need the room. */
.basekit-swap--changing {
  overflow-y: clip;
}
/* Margins of the content would otherwise leak out and be missing in the height. */
.basekit-swap__item {
  display: flow-root;
}
.basekit-swap-enter-active {
  transition: opacity calc(320ms * var(--basekit-fade)) var(--basekit-ease), transform calc(320ms * var(--basekit-pace)) var(--basekit-ease-move);
}
.basekit-swap-leave-active {
  transition: opacity calc(110ms * var(--basekit-fade)) linear;
}
.basekit-swap-enter-from {
  opacity: 0;
  transform: translateY(calc(var(--basekit-rise) / 2 * var(--basekit-travel)));
}
.basekit-swap-leave-to {
  opacity: 0;
}
</style>
