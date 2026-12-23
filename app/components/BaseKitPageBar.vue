<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useAttrs, watch } from 'vue'
import { useBaseKitLabels } from '../composables/useBaseKit'
import type { BaseKitMotion } from '../utils/motion'

/**
 * The bar that keeps a page's action in sight while the page scrolls.
 *
 *  ┌──────────────────────────────────────────────────────────────┐
 *  │ Title          [start]      [actions]  feedback  [ Save ]    │  ← stays
 *  ├──────────────────────────────────────────────────────────────┤
 *  │ field                                                        │
 *  │ field                          scrolls                       │
 *  │ …                                                            │
 *  └──────────────────────────────────────────────────────────────┘
 *
 * Every page has one thing it is mainly for: an editor saves, a list creates,
 * a report exports. That action belongs where it stays reachable. Put it at
 * the end of a twenty-field form and nobody finds it; worse, the answer to it
 * — the error, the confirmation — then sits at the far end of the page as
 * well, so whoever clicks learns nothing about what happened.
 *
 * Hence one bar for both kinds of page. Not two: a list and an editor that
 * arrange their heading, their links and their button differently are two
 * layouts a reader has to learn, for no gain.
 *
 * `position: sticky` rather than a full-height flex column: the bar has to
 * work inside pages somebody else wrote, and rebuilding each of them into a
 * 100vh layout is a change to all of them. Sticky attaches to whatever
 * scrolls — the viewport in a plain document, the panel body in a dashboard
 * shell — and asks nothing of the page but a place to stand.
 *
 * Usage — an editor:
 *
 *   <BaseKitPageBar :title="role.name" :pending="saving" :error="error" @action="save">
 *     <template #actions><BaseKitBackLink to="/admin/roles" /></template>
 *   </BaseKitPageBar>
 *
 * …and a list, which needs nothing but its own label and icon:
 *
 *   <BaseKitPageBar title="Sections" :action-label="t('spaces.add')" action-icon="i-lucide-plus" @action="create" />
 *
 * The order is fixed on purpose, and that is what the slots are for: title,
 * what belongs to the title, the secondary links, the answer, the action.
 *
 * `action` as a slot for the page whose corner holds something else entirely —
 * a form split into tabs that each store on their own, or two buttons side by
 * side. Passing it drops the default button and the caller owns the corner.
 *
 * The button confirms as well: when `pending` ends and a new `feedback` comes
 * with it, it turns green for a moment. Without `feedback` it stays silent,
 * because the end of `pending` alone does not say that it worked. Clear
 * `feedback` when the next run starts, or the second "Saved" is no news.
 *
 * **No listener, no button.** A page that only lists things has no single
 * action, and it should not have to say so: the button appears when someone
 * passes `@action` or fills the slot, and otherwise the corner stays empty.
 * It was the other way round at first, and that was a trap — two thirds of the
 * callers had to write `<template #action />` to get rid of a "Save" they never
 * asked for, and whoever forgot got a button that looked real and did nothing.
 */
const props = withDefaults(defineProps<{
  /** Shown on the left. The `title` slot takes markup the prop cannot. */
  title?: string
  /** The action's label. Defaults to "Save" from `useBaseKit()`. */
  actionLabel?: string
  actionIcon?: string
  /** Spins the button and blocks a second click. */
  pending?: boolean
  /** Greys the button out — nothing to do yet, or no permission to. */
  disabled?: boolean
  /** What went wrong, already translated. Wins over `feedback`. */
  error?: string | null
  /** Confirmation, already translated — shown until the caller clears it. */
  feedback?: string | null
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
}>(), {
  title: '',
  actionLabel: '',
  actionIcon: 'i-lucide-check',
  pending: false,
  disabled: false,
  error: null,
  feedback: null,
})

/**
 * Is anybody listening? `@action` lands in `attrs` as `onAction`, and that is
 * the honest signal: it is exactly what the caller wrote, so it cannot drift
 * from a second `showAction` prop saying the same thing.
 *
 * **Hence no `defineEmits` for it.** Vue strips listeners of declared emits
 * out of `attrs`, which would make the check always false — and the button
 * would vanish everywhere, including the editors that need it. Declaring the
 * emit and asking whether anyone listens are mutually exclusive; the question
 * is worth more here than the typed emit.
 */
defineOptions({ inheritAttrs: false })

const attrs = useAttrs() as { onAction?: () => void }
const hasAction = computed(() => typeof attrs.onAction === 'function')

const labels = useBaseKitLabels()
const label = computed(() => props.actionLabel || labels.value.save)

/** Error beats confirmation: a stale "saved" next to a red line reads as both. */
const message = computed(() => props.error ?? props.feedback)

/** How long the button stays green. */
const HOLD = 1800
/** An answer this long after the end of `pending` still belongs to it. */
const LATE = 1000

const confirmed = ref(false)
let ended = -Infinity
let news = false
let timer: ReturnType<typeof setTimeout> | undefined

watch(() => [props.pending, props.feedback, props.error] as const, ([pending, feedback, error], [wasPending, before]) => {
  if (pending && !wasPending) {
    clearTimeout(timer)
    confirmed.value = false
    news = false
  }
  if (!pending && wasPending) ended = performance.now()
  // A text like "saved 2 min ago" changes by itself, that is not an answer
  if (feedback && feedback !== before && (pending || performance.now() - ended < LATE)) news = true
  if (error) {
    news = false
    confirmed.value = false
  }
  if (pending || !news) return

  news = false
  ended = -Infinity
  confirmed.value = true
  clearTimeout(timer)
  timer = setTimeout(() => { confirmed.value = false }, HOLD)
})
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div v-bind="{ ...$attrs, onAction: undefined }" class="basekit-page-bar" data-test="page-bar" :data-basekit-motion="motion">
    <div class="min-w-0 flex-1">
      <h1 v-if="$slots.title || title" class="truncate text-xl font-semibold">
        <slot name="title">{{ title }}</slot>
      </h1>
    </div>

    <slot name="start" />

    <div class="flex min-w-0 flex-wrap items-center justify-end gap-2">
      <slot name="actions" />

      <Transition name="basekit-page-bar-message" mode="out-in">
        <p
          v-if="message"
          :key="error || 'feedback'"
          class="max-w-64 truncate text-sm"
          :class="error ? 'text-error' : 'text-muted'"
          data-test="page-bar-message"
          :data-kind="error ? 'error' : 'feedback'"
        >
          {{ message }}
        </p>
      </Transition>

      <slot name="action">
        <UButton
          v-if="hasAction"
          class="basekit-page-bar__action"
          :class="{ 'basekit-page-bar__action--confirmed': confirmed }"
          :color="confirmed ? 'success' : 'primary'"
          :icon="confirmed ? 'i-lucide-check' : actionIcon"
          :ui="{ leadingIcon: 'basekit-page-bar__icon' }"
          :loading="pending"
          :disabled="disabled"
          data-test="page-bar-action"
          :data-confirmed="confirmed || undefined"
          @click="attrs.onAction?.()"
        >
          <span v-if="confirmed" class="basekit-page-bar__ring" aria-hidden="true" />
          {{ label }}
        </UButton>
      </slot>
    </div>
  </div>
</template>

<style scoped>
/*
 * `sticky` needs a stacking context above what scrolls past it, and a
 * background: without one the fields show through the bar. The negative
 * margins pull it out to the edges of a padded page so the line underneath
 * reaches across; the padding puts the content back where it belongs.
 *
 * How far it reaches is `--basekit-page-bar-inset`, and by default that is
 * what `UContainer` pads with: 1rem, 1.5rem from `sm`, 2rem from `lg`. Up to
 * 0.11 the `lg` step was missing, and on a wide screen the line stopped 8 px
 * short of the container's edge. A page padded differently sets the variable
 * instead of overriding the margins.
 *
 * `flex-wrap`, because a phone is narrower than a title and three labelled
 * buttons. Without it the bar pushed the whole page sideways; now the
 * actions move to a second line and the title keeps its own.
 *
 * The bottom margin is the bar's own, not the page's. Left to a parent's
 * `space-y`, the first line underneath ends up against the rule — and it is
 * the same first line on every page that uses this, so the gap belongs here
 * once rather than on each of them. Put the bar outside a `gap-*` grid, or
 * the two add up.
 */
.basekit-page-bar {
  --basekit-page-bar-inset: 1rem;
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin: -1.5rem calc(-1 * var(--basekit-page-bar-inset)) 1.5rem;
  padding: 1rem var(--basekit-page-bar-inset);
  background: var(--ui-bg);
  border-bottom: 1px solid var(--ui-border);
}

.basekit-page-bar-message-enter-active {
  transition: opacity calc(260ms * var(--basekit-fade)) var(--basekit-ease), transform calc(260ms * var(--basekit-pace)) var(--basekit-ease-move);
}
.basekit-page-bar-message-leave-active {
  transition: opacity calc(110ms * var(--basekit-fade)) linear;
}
.basekit-page-bar-message-enter-from {
  opacity: 0;
  transform: translateX(calc(var(--basekit-rise) * var(--basekit-travel)));
}
.basekit-page-bar-message-leave-to {
  opacity: 0;
}

.basekit-page-bar__action {
  position: relative;
}
/* The tick is uncovered from the left, the way it would be drawn. */
.basekit-page-bar__action--confirmed :deep(.basekit-page-bar__icon) {
  animation: basekit-page-bar-tick calc(320ms * var(--basekit-pace)) var(--basekit-ease) calc(100ms * var(--basekit-pace)) backwards;
}
@keyframes basekit-page-bar-tick {
  from { clip-path: inset(0 100% 0 0); }
  to { clip-path: inset(0); }
}
.basekit-page-bar__ring {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  animation: basekit-page-bar-ring calc(650ms * var(--basekit-pace)) ease-out;
}
@keyframes basekit-page-bar-ring {
  from { box-shadow: 0 0 0 0 var(--basekit-check); opacity: 0.5; }
  to { box-shadow: 0 0 0 calc(10px * var(--basekit-travel)) var(--basekit-check); opacity: 0; }
}

@media (min-width: 640px) {
  .basekit-page-bar {
    --basekit-page-bar-inset: 1.5rem;
  }
}

@media (min-width: 1024px) {
  .basekit-page-bar {
    --basekit-page-bar-inset: 2rem;
  }
}
</style>
