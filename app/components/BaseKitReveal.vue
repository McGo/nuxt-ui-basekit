<script setup lang="ts">
import { computed } from 'vue'
import type { BaseKitMotion } from '../utils/motion'

/**
 * Lets a block of the page arrive instead of popping in.
 *
 *   <BaseKitReveal><header>…</header></BaseKitReveal>
 *   <BaseKitReveal :index="1"><section>…</section></BaseKitReveal>
 *   <BaseKitReveal :index="2"><section>…</section></BaseKitReveal>
 *
 * `index` is the place in the order, not a time: the steps between neighbours
 * come from `--basekit-stagger`, so a page keeps one rhythm. From the eighth on
 * they arrive together — a list of fifty rows must not take two seconds.
 *
 * A CSS animation rather than `<Transition appear>`: it runs once when the
 * element is inserted and never again when its content changes, which is what
 * separates an entrance from a flicker. It fills backwards only, so that no
 * `transform` is left behind — that would turn the block into the containing
 * block of every fixed or sticky element inside it.
 *
 * `variant="mask"` uncovers the block from its lower edge instead, for a picture
 * or a chart. The block stands still and only its visible part grows, which
 * suits something that is looked at rather than read.
 *
 * `variant="settle"` lets what is inside a card arrive a touch after the card
 * itself, one part after another: the direct children of the slot's element.
 * For one or two cards that appear on an action, not for a full page.
 *
 * Use it for the three to six large parts of a page, not for each row in them.
 */
const props = withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  /** Place in the order of appearance, starting at 0. */
  index?: number
  /** Rendered element. */
  as?: string
  variant?: 'rise' | 'mask' | 'settle'
}>(), {
  index: 0,
  as: 'div',
  variant: 'rise',
})

const LAST = 7
const step = computed(() => Math.min(Math.max(props.index, 0), LAST))
</script>

<template>
  <component :is="as" class="basekit-reveal" :class="variant !== 'rise' && `basekit-reveal--${variant}`" :style="{ animationDelay: `calc(var(--basekit-stagger) * ${step} * var(--basekit-pace))` }" data-test="reveal" :data-basekit-motion="motion">
    <slot />
  </component>
</template>

<style scoped>
.basekit-reveal {
  animation: basekit-reveal calc(var(--basekit-motion) * var(--basekit-fade)) var(--basekit-ease-move) backwards;
}

@keyframes basekit-reveal {
  from {
    opacity: 0;
    transform: translateY(calc(var(--basekit-rise) * var(--basekit-travel)));
  }
}

.basekit-reveal--mask {
  animation-name: basekit-reveal-mask;
  animation-duration: calc(var(--basekit-motion) * 1.7 * var(--basekit-fade));
  animation-timing-function: var(--basekit-ease);
}
/* Where nothing travels it fades instead of being uncovered. */
@keyframes basekit-reveal-mask {
  from { opacity: min(var(--basekit-travel), 1); clip-path: inset(calc(100% * min(var(--basekit-travel), 1)) 0 0 0 round calc(var(--ui-radius) * 2)); }
  to { clip-path: inset(0 round calc(var(--ui-radius) * 2)); }
}

.basekit-reveal--settle :deep(> * > *) {
  animation: basekit-reveal calc(var(--basekit-motion) * 1.3 * var(--basekit-fade)) var(--basekit-ease-move) calc(var(--basekit-stagger) * 4 * var(--basekit-pace)) backwards;
}
.basekit-reveal--settle :deep(> * > :nth-child(1)) { animation-delay: calc(var(--basekit-stagger) * 1.5 * var(--basekit-pace)); }
.basekit-reveal--settle :deep(> * > :nth-child(2)) { animation-delay: calc(var(--basekit-stagger) * 2.5 * var(--basekit-pace)); }
.basekit-reveal--settle :deep(> * > :nth-child(3)) { animation-delay: calc(var(--basekit-stagger) * 3.5 * var(--basekit-pace)); }
</style>
