<script setup lang="ts">
import type { BaseKitMotion } from '../utils/motion'

/**
 * An icon that turns into another one instead of being exchanged for it.
 *
 *   <UButton :aria-label="copied ? 'Copied' : 'Copy'" @click="copy">
 *     <BaseKitIconSwap :name="copied ? 'i-lucide-check' : 'i-lucide-copy'" />
 *   </UButton>
 *
 * Copy and copied, play and pause, menu and close. Both icons share one spot
 * for a moment: the old one shrinks into a blur while the new one comes out of
 * it. The blur is what carries it, since without it two outlines lie on top of
 * each other and the eye sees both.
 *
 * It runs when `name` changes, never on the first render. The size comes from
 * the text size around it, or from a class: `class="size-5"`.
 *
 * The icon is decoration. What it means belongs in the label of the control
 * around it. For whole blocks of content there is `BaseKitSwap`.
 */
defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  /** Icon name as `UIcon` takes it. */
  name: string
}>()
</script>

<template>
  <span class="basekit-icon-swap" aria-hidden="true" data-test="icon-swap" :data-basekit-motion="motion">
    <Transition name="basekit-icon-swap">
      <span :key="name" class="basekit-icon-swap__item">
        <UIcon :name="name" class="size-full" />
      </span>
    </Transition>
  </span>
</template>

<style scoped>
/* `:where` keeps this weaker than a size class from outside. */
:where(.basekit-icon-swap) {
  width: 1.25em;
  height: 1.25em;
}
.basekit-icon-swap {
  display: inline-grid;
  flex-shrink: 0;
}
.basekit-icon-swap__item {
  display: flex;
  grid-area: 1 / 1;
  min-width: 0;
  min-height: 0;
}
.basekit-icon-swap-enter-active,
.basekit-icon-swap-leave-active {
  transition:
    opacity calc(220ms * var(--basekit-fade)) var(--basekit-ease),
    transform calc(220ms * var(--basekit-pace)) var(--basekit-ease-move),
    filter calc(220ms * var(--basekit-pace)) var(--basekit-ease);
}
.basekit-icon-swap-enter-from,
.basekit-icon-swap-leave-to {
  opacity: 0;
  transform: scale(max(0.1, 1 - 0.5 * var(--basekit-travel)));
  filter: blur(calc(4px * min(var(--basekit-travel), 1)));
}
</style>
