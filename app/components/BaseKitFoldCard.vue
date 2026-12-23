<script setup lang="ts">
import { useId } from 'vue'
import BaseKitCollapse from './BaseKitCollapse.vue'
import type { BaseKitMotion } from '../utils/motion'

/**
 * A card that shows one line and keeps the rest until asked.
 *
 *   <BaseKitFoldCard v-model:open="open" title="Rights" summary="12 of 40">…</BaseKitFoldCard>
 *
 * `summary` is what makes it worth folding: with "12 of 40" next to the title,
 * most readers never have to open it. A folded card without one is a closed
 * drawer without a label.
 *
 * The content stays mounted, so a half-filled form survives folding. While
 * folded it is inert: neither the tab key nor a screen reader gets lost in it.
 */
withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  title: string
  summary?: string
  icon?: string
  variant?: 'outline' | 'quiet'
}>(), {
  summary: '',
  icon: '',
  variant: 'outline',
})

const open = defineModel<boolean>('open', { default: false })
const id = useId()
</script>

<template>
  <section class="basekit-fold" :class="[`basekit-fold--${variant}`]" data-test="fold" :data-basekit-motion="motion">
    <h3>
      <button type="button" class="basekit-fold__head" :aria-expanded="open" :aria-controls="id" data-test="fold-toggle" @click="open = !open">
        <UIcon v-if="icon" :name="icon" class="size-4 shrink-0 text-dimmed" />
        <span class="min-w-0 flex-1 truncate text-sm font-semibold text-highlighted">{{ title }}</span>
        <span v-if="summary" class="shrink-0 text-sm text-muted">{{ summary }}</span>
        <UIcon name="i-lucide-chevron-down" class="basekit-fold__chevron size-4 shrink-0 text-dimmed" :class="{ 'basekit-fold__chevron--open': open }" />
      </button>
    </h3>
    <BaseKitCollapse :id="id" :open="open">
      <div class="px-5 pb-4 pt-1" :inert="!open"><slot /></div>
    </BaseKitCollapse>
  </section>
</template>

<style scoped>
.basekit-fold {
  border: 1px solid var(--ui-border);
  border-radius: calc(var(--ui-radius) * 3);
  background: var(--ui-bg);
}
.basekit-fold--quiet {
  border-color: transparent;
  background: color-mix(in oklab, var(--ui-bg-elevated) 60%, transparent);
}
.basekit-fold__head {
  display: flex;
  width: 100%;
  min-height: 2.75rem;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 1.25rem;
  border-radius: inherit;
  text-align: start;
  cursor: pointer;
}
.basekit-fold__head:focus-visible {
  outline: 2px solid var(--basekit-accent);
  outline-offset: 2px;
}
.basekit-fold__chevron { transition: transform calc(320ms * var(--basekit-pace)) var(--basekit-ease-move); }
.basekit-fold__chevron--open { transform: rotate(180deg); }
</style>
