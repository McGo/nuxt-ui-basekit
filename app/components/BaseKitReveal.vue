<script setup lang="ts">
import { computed } from 'vue'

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
 * Use it for the three to six large parts of a page, not for each row in them.
 */
const props = withDefaults(defineProps<{
  /** Place in the order of appearance, starting at 0. */
  index?: number
  /** Rendered element. */
  as?: string
}>(), {
  index: 0,
  as: 'div',
})

const LAST = 7
const step = computed(() => Math.min(Math.max(props.index, 0), LAST))
</script>

<template>
  <component :is="as" class="basekit-reveal" :style="{ animationDelay: `calc(var(--basekit-stagger) * ${step})` }" data-test="reveal">
    <slot />
  </component>
</template>

<style scoped>
.basekit-reveal {
  animation: basekit-reveal var(--basekit-motion) var(--basekit-ease) backwards;
}

@keyframes basekit-reveal {
  from {
    opacity: 0;
    transform: translateY(var(--basekit-rise));
  }
}

@media (prefers-reduced-motion: reduce) {
  .basekit-reveal {
    animation: none;
  }
}
</style>
