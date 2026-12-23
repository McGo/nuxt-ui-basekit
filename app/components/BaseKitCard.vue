<script setup lang="ts">
import { computed } from 'vue'
import { NuxtLink } from '#components'
import type { BaseKitMotion } from '../utils/motion'

/**
 * The container, in four weights.
 *
 *   outline   a hairline — the default, for things that sit side by side
 *   raised    a soft shadow — the one thing on the page that matters most
 *   quiet     a tinted ground without a line — context, asides, settings
 *   edge      a hairline plus a coloured edge — something with a state
 *
 * Four, because a page where every block wears the same frame has no order.
 * Pick by importance, not by taste: at most one `raised` per view, `edge`
 * only where `tone` says something, `quiet` for what may be skipped.
 *
 * With `to` the whole card leads somewhere, with `clickable` it emits
 * `select`. Either way the title is the actual link or button and its hit area
 * is stretched over the card. A card wrapped in an `<a>` would read its entire
 * content out as link text, and could hold no second button. Whatever sits in
 * `actions` stays clickable on its own; elsewhere give it
 * `class="relative z-1"`.
 *
 * Only a card that leads somewhere moves under the pointer. Lifting one that
 * does nothing promises a click that is not there.
 */
const props = withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  variant?: 'outline' | 'raised' | 'quiet' | 'edge'
  /** Colour of the edge and of the icon. */
  tone?: 'neutral' | 'accent' | 'ok' | 'warn' | 'error'
  title?: string
  description?: string
  icon?: string
  /** Makes the card a link. Needs a title. */
  to?: string
  /** Makes the card a button that emits `select`. Needs a title. */
  clickable?: boolean
  /** Rendered element. */
  as?: string
}>(), {
  variant: 'outline',
  tone: 'neutral',
  title: '',
  description: '',
  icon: '',
  to: undefined,
  clickable: false,
  as: 'section',
})

const emit = defineEmits<{ select: [] }>()

const active = computed(() => !!props.to || props.clickable)
</script>

<template>
  <component
    :is="as" class="basekit-card" :class="[`basekit-card--${variant}`, { 'basekit-card--active': active }]"
    :data-tone="tone" data-test="card" :data-basekit-motion="motion"
  >
    <header v-if="title || $slots.eyebrow || $slots.actions" class="flex items-start gap-3">
      <UIcon v-if="icon" :name="icon" class="basekit-card__icon mt-0.5 size-4 shrink-0" />
      <div class="min-w-0 flex-1">
        <div v-if="$slots.eyebrow" class="mb-1 text-xs text-muted"><slot name="eyebrow" /></div>
        <h3 v-if="title" class="text-sm font-semibold text-pretty text-highlighted">
          <NuxtLink v-if="to" :to="to" class="basekit-card__hit" data-test="card-link">{{ title }}</NuxtLink>
          <button v-else-if="clickable" type="button" class="basekit-card__hit cursor-pointer text-start" data-test="card-button" @click="emit('select')">{{ title }}</button>
          <template v-else>{{ title }}</template>
        </h3>
        <p v-if="description" class="mt-0.5 text-sm text-muted">{{ description }}</p>
      </div>
      <div v-if="$slots.actions" class="relative z-1 -my-1 -me-1.5 flex shrink-0 items-center gap-1">
        <slot name="actions" />
      </div>
    </header>

    <div v-if="$slots.default" :class="{ 'mt-3': title || $slots.eyebrow || $slots.actions }"><slot /></div>
    <footer v-if="$slots.footer" class="mt-auto pt-4 text-xs text-muted"><slot name="footer" /></footer>
  </component>
</template>

<style scoped>
.basekit-card {
  --basekit-tone: var(--ui-border-accented);
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 1rem 1.25rem;
  border: 1px solid var(--ui-border);
  border-radius: calc(var(--ui-radius) * 3);
  background: var(--ui-bg);
}
.basekit-card[data-tone='accent'] { --basekit-tone: var(--basekit-accent); }
.basekit-card[data-tone='ok'] { --basekit-tone: var(--basekit-state-ok); }
.basekit-card[data-tone='warn'] { --basekit-tone: var(--basekit-state-warn); }
.basekit-card[data-tone='error'] { --basekit-tone: var(--basekit-state-error); }

.basekit-card__icon { color: var(--basekit-tone); }
.basekit-card[data-tone='neutral'] .basekit-card__icon { color: var(--ui-text-dimmed); }

.basekit-card--raised { box-shadow: var(--basekit-shadow); }
.basekit-card--quiet {
  border-color: transparent;
  background: color-mix(in oklab, var(--ui-bg-elevated) 60%, transparent);
}

/*
 * Inside the frame, not on it: a thick border on one side bends at the corners.
 * The layer spans the whole card and carries its rounding, only a strip of it
 * shows. Grown to full height it follows the corner instead of poking out.
 */
.basekit-card--edge::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: calc(var(--ui-radius) * 3 - 1px);
  background: var(--basekit-tone);
  clip-path: inset(0.75rem calc(100% - 3px) 0.75rem 0 round 0 3px 3px 0);
  pointer-events: none;
  transition: clip-path calc(var(--basekit-motion) * var(--basekit-pace)) var(--basekit-ease), background-color calc(var(--basekit-motion) * var(--basekit-fade)) var(--basekit-ease);
}
.basekit-card--edge:dir(rtl)::before { clip-path: inset(0.75rem 0 0.75rem calc(100% - 3px) round 3px 0 0 3px); }

.basekit-card--active {
  transition:
    transform calc(240ms * var(--basekit-pace)) var(--basekit-ease-move),
    box-shadow calc(240ms * var(--basekit-fade)) var(--basekit-ease),
    border-color calc(160ms * var(--basekit-fade)) linear,
    background-color calc(160ms * var(--basekit-fade)) linear;
}
.basekit-card__hit { outline: none; }
.basekit-card__hit::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
}
.basekit-card:has(.basekit-card__hit:focus-visible) {
  outline: 2px solid var(--basekit-accent);
  outline-offset: 2px;
}
.basekit-card--active:active { transform: translateY(0); }

/* Touch has no hover; there the state would stick after the tap. */
@media (hover: hover) {
  .basekit-card--active:hover:not(:active) {
    transform: translateY(calc(var(--basekit-lift) * -1 * var(--basekit-travel)));
    border-color: var(--ui-border-accented);
    box-shadow: var(--basekit-shadow-lifted);
  }
  .basekit-card--active.basekit-card--quiet:hover {
    border-color: transparent;
    background: var(--ui-bg-elevated);
  }
  .basekit-card--active.basekit-card--edge:hover::before { clip-path: inset(0 calc(100% - 3px) 0 0 round 0); }
  .basekit-card--active.basekit-card--edge:dir(rtl):hover::before { clip-path: inset(0 0 0 calc(100% - 3px) round 0); }
}
</style>
