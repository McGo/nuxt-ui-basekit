<script setup lang="ts">
import { useBaseKitLabels } from '../composables/useBaseKit'
import type { BaseKitMotion } from '../utils/motion'

/**
 * A loading state for a page or a section of one.
 *
 * Pages that fetch in `onMounted` show their form immediately otherwise — with
 * empty fields that fill themselves a blink later. Whoever types fast writes
 * into a field that is about to be overwritten; whoever reads slowly takes the
 * record for empty.
 *
 * Hence: spinner first, content after. The spinner says "in a moment", the
 * empty form says "nothing here" — and only one of those is true.
 *
 * Two ways, both valid:
 *
 *   <BaseKitPending :pending="pending">
 *     <UForm …>   <!-- appears once the data is in -->
 *   </BaseKitPending>
 *
 *   <BaseKitPending v-if="pending" />
 *
 * Set `label` only where the operation takes a while and has a name ("Searching").
 * On an ordinary form the bare spinner is more honest than a word nobody reads.
 *
 * Where the shape of the content is known, the `skeleton` slot draws it in
 * advance:
 *
 *   <BaseKitPending :pending="pending">
 *     <template #skeleton><USkeleton class="h-40" /> …</template>
 *     <ArticleCard :article="article" />
 *   </BaseKitPending>
 *
 * One sheen runs across all of it, and once the data is in, the content takes
 * over from top to bottom in the same place. That only works when both have
 * the same measurements; a skeleton that is taller than its content makes the
 * page jump after all. `size` does not apply here, the skeleton has a height
 * of its own.
 */
withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  /** While true, the spinner stands in for the content. */
  pending?: boolean
  /** Optional label below the spinner. */
  label?: string
  /**
   * Height of the area. `page` for a whole page, `inline` for a section within
   * one — otherwise the layout jumps when the content arrives.
   */
  size?: 'page' | 'inline'
}>(), {
  pending: true,
  label: undefined,
  size: 'page',
})

defineSlots<{
  default?: () => unknown
  /** The shape of the content while it is on its way, instead of the spinner. */
  skeleton?: () => unknown
}>()

const labels = useBaseKitLabels()
</script>

<template>
  <div v-if="$slots.skeleton" class="basekit-pending" :aria-busy="pending" data-test="pending-handoff" :data-basekit-motion="motion">
    <span class="sr-only" role="status">{{ pending ? label ?? labels.loading : '' }}</span>
    <Transition name="basekit-handoff">
      <div v-if="pending" class="basekit-pending__skeleton" aria-hidden="true" data-test="pending-skeleton">
        <slot name="skeleton" />
      </div>
      <div v-else class="basekit-pending__content">
        <slot />
      </div>
    </Transition>
  </div>
  <div
    v-else-if="pending"
    class="flex flex-col items-center justify-center gap-3 text-muted"
    :class="size === 'page' ? 'min-h-64 py-12' : 'min-h-24 py-6'"
    role="status"
    aria-live="polite"
  >
    <UIcon name="i-lucide-loader-circle" class="size-6 animate-spin" />
    <span v-if="label" class="text-sm">{{ label }}</span>
  </div>
  <slot v-else />
</template>

<style scoped>
.basekit-pending {
  position: relative;
}
.basekit-pending__content {
  display: flow-root;
}
.basekit-pending__skeleton {
  position: relative;
  display: flow-root;
  overflow: clip;
}
/* One sheen for all of it. The pulse of `USkeleton` would work against it. */
.basekit-pending__skeleton :deep(.animate-pulse) {
  animation: none;
}
.basekit-pending__skeleton::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(100deg, transparent 30%, color-mix(in srgb, var(--ui-bg) 70%, transparent) 50%, transparent 70%);
  content: "";
  transform: translateX(-100%);
  animation: basekit-pending-sheen calc(1500ms * min(var(--basekit-pace), 1)) ease-in-out infinite;
}
@keyframes basekit-pending-sheen {
  to { transform: translateX(100%); }
}

/* The same edge runs down both: above it the content, below it the skeleton. */
.basekit-handoff-enter-active {
  mask-image: linear-gradient(to bottom, #000 34%, transparent 66%);
  mask-size: 100% 300%;
  animation: basekit-handoff calc(620ms * var(--basekit-fade)) ease-in-out both;
}
.basekit-handoff-leave-active {
  position: absolute;
  inset: 0;
  mask-image: linear-gradient(to bottom, transparent 34%, #000 66%);
  mask-size: 100% 300%;
  pointer-events: none;
  animation: basekit-handoff-leave calc(620ms * var(--basekit-fade)) ease-in-out both;
}
/* Where nothing travels the edge stands still and both fade instead. */
@keyframes basekit-handoff {
  from { mask-position: 0 calc(100% * min(var(--basekit-travel), 1)); opacity: min(var(--basekit-travel), 1); }
  to { mask-position: 0 0; opacity: 1; }
}
@keyframes basekit-handoff-leave {
  from { mask-position: 0 100%; opacity: 1; }
  to { mask-position: 0 calc(100% * (1 - min(var(--basekit-travel), 1))); opacity: min(var(--basekit-travel), 1); }
}
</style>
