<script setup lang="ts">
import BaseKitCard from './BaseKitCard.vue'
import type { BaseKitMotion } from '../utils/motion'

/**
 * One record of a list as a card: number, title, state, and how far it is.
 *
 *  ┌──────────────────────────────────┐
 *  │ ACME-12                  ● Doing │
 *  │ New price list for spring        │
 *  │ (slot)                           │
 *  │ ━━━━━━━━━━───────                │
 *  │ Anna                 2 hours ago │
 *  └──────────────────────────────────┘
 *
 * For lists that are browsed rather than compared. Somebody looking for the
 * highest value in a column needs `BaseKitDataTable`.
 *
 * `live` lets the dot pulse: something is working on this record right now,
 * without anybody having to do anything. Not for "new" or "important" — a page
 * with twelve pulsing dots is a page nobody looks at.
 */
withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  title: string
  /** Number or short name, set in the monospaced face. */
  id?: string
  to?: string
  status?: string
  tone?: 'neutral' | 'accent' | 'ok' | 'warn' | 'error'
  variant?: 'outline' | 'raised' | 'quiet' | 'edge'
  live?: boolean
  /** 0 to 100. Left out when undefined. */
  progress?: number
  /** Settled: the card steps back. */
  muted?: boolean
}>(), {
  id: '',
  to: undefined,
  status: '',
  tone: 'neutral',
  variant: 'outline',
  live: false,
  progress: undefined,
  muted: false,
})
</script>

<template>
  <BaseKitCard :motion="motion" :title="title" :to="to" :tone="tone" :variant="variant" as="article" class="basekit-record h-full" :class="{ 'opacity-60': muted }">
    <template v-if="id || status" #eyebrow>
      <span class="flex items-center justify-between gap-3">
        <span class="truncate font-mono">{{ id }}</span>
        <span v-if="status" class="inline-flex shrink-0 items-center gap-1.5 text-default" data-test="record-status">
          <span class="basekit-record__dot" :class="{ 'basekit-record__dot--live': live }" :data-tone="tone" />{{ status }}
        </span>
      </span>
    </template>
    <slot />
    <template v-if="$slots.footer || progress !== undefined" #footer>
      <div v-if="progress !== undefined" class="basekit-record__track" role="progressbar" :aria-valuenow="progress" aria-valuemin="0" aria-valuemax="100" :aria-label="title" data-test="record-progress">
        <span :style="{ transform: `scaleX(${Math.min(Math.max(progress, 0), 100) / 100})` }" />
      </div>
      <slot name="footer" />
    </template>
  </BaseKitCard>
</template>

<style scoped>
.basekit-record__dot {
  --basekit-tone: var(--ui-text-dimmed);
  position: relative;
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 50%;
  background: var(--basekit-tone);
  transition: background-color calc(var(--basekit-motion) * var(--basekit-fade)) var(--basekit-ease);
}
.basekit-record__dot[data-tone='accent'] { --basekit-tone: var(--basekit-accent); }
.basekit-record__dot[data-tone='ok'] { --basekit-tone: var(--basekit-state-ok); }
.basekit-record__dot[data-tone='warn'] { --basekit-tone: var(--basekit-state-warn); }
.basekit-record__dot[data-tone='error'] { --basekit-tone: var(--basekit-state-error); }
.basekit-record__dot--live::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: var(--basekit-tone);
  opacity: 0;
  animation: basekit-record-live calc(2.4s * min(var(--basekit-pace), 1)) var(--basekit-ease) infinite;
}
@keyframes basekit-record-live {
  from { opacity: 0.5; transform: scale(1); }
  70%, to { opacity: 0; transform: scale(calc(1 + 2.2 * var(--basekit-travel))); }
}

.basekit-record__track {
  height: 2px;
  margin-bottom: 0.75rem;
  overflow: hidden;
  border-radius: 2px;
  background: var(--ui-border);
}
.basekit-record__track > span {
  display: block;
  height: 100%;
  transform-origin: left;
  background: var(--basekit-accent);
  transition: transform calc(600ms * var(--basekit-pace)) var(--basekit-ease);
}
</style>
