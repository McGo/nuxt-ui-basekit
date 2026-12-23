<script setup lang="ts">
import type { ModalProps } from '@nuxt/ui'
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { useBaseKitLabels } from '../composables/useBaseKit'
import { motionAt, type BaseKitMotion } from '../utils/motion'

/**
 * A card that grows into its own large view and shrinks back to its place.
 *
 *   <BaseKitExpandCard title="Project brief">
 *     <template #card><h3>Project brief</h3><p>Two lines …</p></template>
 *     <h3>Project brief</h3><p>All of it …</p>
 *   </BaseKitExpandCard>
 *
 * The same object, only larger: whoever closes it knows where it went. Its
 * place in the page stays empty meanwhile. That works best when the large view
 * begins with what the card shows, in the same spot and size, so that only the
 * rest seems to be added.
 *
 * The large view is a `UModal`: the focus stays inside and returns to the card,
 * Escape and a click beside it close, and menus or selects in it work.
 *
 * During the movement the `card` slot is rendered a second time, so it must
 * not contain ids. The whole card is one button named by `title`; further
 * buttons belong into the large view.
 *
 * For a few more lines in the same place there is `BaseKitFoldCard`, for a
 * record with an address of its own a link.
 */
defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  /** Name of the card's button and of the dialog. */
  title: string
}>()

defineSlots<{
  /** What the card shows in the page. */
  card: () => unknown
  /** The large view. */
  default: (scope: { close: () => void }) => unknown
}>()

const open = defineModel<boolean>('open', { default: false })

/** At the level `enhanced`, the same in the styles below. */
const DURATION = 380
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

const labels = useBaseKitLabels()
const card = useTemplateRef<HTMLElement>('card')
const panel = ref<HTMLElement | null>(null)
/** Width of the card while the view is on its way, otherwise `null`. */
const ghost = ref<number | null>(null)
/** The place in the page is empty, from opening until the view is back. */
const away = ref(false)
let moves: Animation[] = []

/** The dialog hangs at the end of the document and takes the level from the card. */
const level = ref<BaseKitMotion>()
// From Nuxt UI 4.13 (reka-ui 2.11) `content` takes no data attributes in its type; they still reach the element
const content = computed(() => ({ 'data-basekit-motion': level.value }) as ModalProps['content'])
const dialog = () => panel.value?.closest<HTMLElement>('.basekit-expand')

/** Moves the dialog between the place of the card and its own. */
async function travel(direction: 'out' | 'back'): Promise<void> {
  const el = dialog()
  if (!el || !card.value || !panel.value || !el.animate) return
  const { travel: far, pace, fade } = motionAt(card.value)

  // Interrupted on the way: measure where it is going, not where it is
  moves.forEach(m => m.cancel())
  if (!far) {
    // Nothing travels: the large view only fades
    if (fade) moves = [el.animate({ opacity: direction === 'out' ? [0, 1] : [1, 0] }, { duration: DURATION * fade / 2, fill: direction === 'out' ? 'none' : 'both' })]
    return
  }
  const from = card.value.getBoundingClientRect()
  const to = el.getBoundingClientRect()
  ghost.value = from.width

  const at = (box: DOMRect) => ({
    left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`,
    translate: '0 0', maxWidth: 'none', maxHeight: 'none',
  })
  // Turned around rather than played backwards: the curve is meant to end softly both ways
  const way = (frames: Keyframe[]) => direction === 'out' ? frames : frames.reverse()
  const options = { duration: DURATION * pace, easing: EASE, fill: 'both' as const }
  // The content keeps its final width, otherwise the text would wrap anew in every frame
  const width = `${to.width}px`
  const own = [
    el.animate(way([at(from), at(to)]), options),
    panel.value.animate([{ width }, { width }], options),
  ]
  moves = own
  await nextTick()

  const old = panel.value?.querySelector('[data-ghost]')
  const fresh = panel.value?.querySelector('[data-view]')
  if (old) own.push(old.animate(way([{ opacity: 1 }, { opacity: 0, offset: direction === 'out' ? 0.4 : 0.6 }, { opacity: 0 }]), options))
  if (fresh) own.push(fresh.animate(way([{ opacity: 0 }, { opacity: 1, offset: direction === 'out' ? 0.6 : 0.4 }, { opacity: 1 }]), options))

  const arrived = await Promise.all(own.map(m => m.finished)).then(() => true, () => false)
  if (!arrived || direction === 'back') return
  own.forEach(m => m.cancel())
  ghost.value = null
}

// The panel appears once the modal has put it into the page, before the paint
watch(panel, (el) => { if (el) void travel('out') }, { flush: 'post' })

let back: ReturnType<typeof setTimeout> | undefined
watch(open, (now) => {
  clearTimeout(back)
  const { level: at, travel: far, pace } = motionAt(card.value)
  level.value = at
  if (now) { away.value = true; return }
  if (!panel.value || !far) { away.value = false; void travel('back'); return }
  void travel('back')
  // Same time as the hold in the styles below, after which the modal is gone
  back = setTimeout(() => { away.value = false; ghost.value = null }, DURATION * pace)
})
</script>

<template>
  <div ref="card" class="basekit-expand-card" :class="{ 'basekit-expand-card--away': away }" data-test="expand-card" :data-basekit-motion="motion">
    <slot name="card" />
    <button
      type="button" class="basekit-expand-card__hit" :aria-label="title" aria-haspopup="dialog" :aria-expanded="open"
      data-test="expand-open" @click="open = true"
    />
  </div>

  <UModal
    v-model:open="open"
    :title="title"
    :content="content"
    :ui="{ overlay: 'basekit-stage', content: 'basekit-expand' }"
  >
    <template #content>
      <div :ref="(el) => { panel = el as HTMLElement | null }" class="basekit-expand__panel" data-test="expand-panel">
        <div v-if="ghost !== null" class="basekit-expand__ghost" :style="{ width: `${ghost}px` }" data-ghost aria-hidden="true" inert>
          <slot name="card" />
        </div>
        <div data-view class="basekit-expand__view">
          <slot :close="() => { open = false }" />
        </div>
        <UButton
          color="neutral" variant="ghost" icon="i-lucide-x" class="absolute end-2 top-2" :aria-label="labels.close"
          data-test="expand-close" @click="open = false"
        />
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.basekit-expand-card {
  position: relative;
  border-radius: calc(var(--ui-radius) * 2);
  background: var(--ui-bg);
  box-shadow: 0 0 0 1px var(--ui-border);
  transition: box-shadow calc(200ms * var(--basekit-fade)) var(--basekit-ease);
}
/* Not `visibility`: the focus has to be able to return here. */
.basekit-expand-card--away {
  opacity: 0;
}
.basekit-expand-card__hit {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  cursor: pointer;
}
.basekit-expand-card__hit:focus-visible {
  outline: 2px solid var(--basekit-accent);
  outline-offset: 2px;
}
@media (hover: hover) {
  .basekit-expand-card:hover {
    box-shadow: 0 0 0 1px var(--ui-border-accented), var(--basekit-shadow-lifted);
  }
}
</style>

<!-- Not scoped: the modal lives at the end of the document. -->
<style>
.basekit-expand[data-state] {
  overflow: clip;
  animation: none;
}
/* Does nothing but last. The modal removes itself when its closing animation
   ends, and the way back to the card needs that time (DURATION above). */
.basekit-expand[data-state='closed'] {
  animation: basekit-expand-hold calc(380ms * var(--basekit-fade)) linear forwards;
}
@keyframes basekit-expand-hold {
  from { outline-color: transparent; }
  to { outline-color: transparent; }
}
.basekit-expand__panel {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  max-height: inherit;
}
.basekit-expand__view {
  min-height: 0;
  overflow-y: auto;
}
.basekit-expand__ghost {
  position: absolute;
  z-index: 1;
  top: 0;
  left: 0;
  pointer-events: none;
}
</style>
