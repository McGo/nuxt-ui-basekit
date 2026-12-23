<script lang="ts">
export interface BaseKitSwipeAction {
  key: string
  label: string
  icon?: string
  color?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import type { BaseKitMotion } from '../utils/motion'

/**
 * A list row that slides aside and shows what can be done with it.
 *
 *   <li v-for="mail in mails" :key="mail.id">
 *     <BaseKitSwipeRow
 *       :actions="[
 *         { key: 'archive', label: 'Archive', icon: 'i-lucide-archive', color: 'primary' },
 *         { key: 'delete', label: 'Delete', icon: 'i-lucide-trash-2', color: 'error' },
 *       ]"
 *       @select="key => run(key, mail)"
 *     >…</BaseKitSwipeRow>
 *   </li>
 *
 * The row follows the finger to the left and the actions stretch in behind it.
 * Past their full width it gives way ever more slowly. Letting go decides by
 * distance and speed whether it stays open. A long swipe triggers nothing by
 * itself: deleting by a gesture that went too far is not worth the saved tap.
 *
 * Vertical movement stays with the page, so the list scrolls as before.
 * A tap on the open row, a press outside of it and Escape close it again,
 * which also means that one row at most is open.
 *
 * Nobody sees that a row can be swiped. The actions are therefore real buttons
 * in the tab order, and the row opens when one of them gets the focus. They
 * still belong in a second, visible place such as the record's own page.
 *
 * Two or three actions fit on a phone. The row needs an opaque ground, which is
 * `--ui-bg`; padding belongs into the slot.
 */
const props = defineProps<{ motion?: BaseKitMotion, actions: BaseKitSwipeAction[] }>()
const emit = defineEmits<{ select: [key: string] }>()
const open = defineModel<boolean>('open', { default: false })

/** Width of one action when the row is open. */
const ACTION = 76
/** Movement before it is clear where the finger wants to go. */
const SLACK = 8
/** How much of the movement gets through past the full width. */
const RESISTANCE = 0.25
/** Pixels per millisecond from which on speed decides instead of distance. */
const FLICK = 0.4

const root = useTemplateRef<HTMLElement>('root')
const full = computed(() => props.actions.length * ACTION)
/** How far the row is pushed aside while dragged, otherwise `null`. */
const dragged = ref<number | null>(null)
const offset = computed(() => dragged.value ?? (open.value ? full.value : 0))

let press: { id: number, x: number, y: number, from: number, lastX: number, lastT: number, speed: number } | null = null
/** The click that follows a drag belongs to the drag. */
let swallowClick = false

function down(event: PointerEvent): void {
  swallowClick = false
  if (event.button !== 0 || !props.actions.length) return
  // Text fields need the horizontal movement themselves
  if ((event.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"]')) return
  press = { id: event.pointerId, x: event.clientX, y: event.clientY, from: offset.value, lastX: event.clientX, lastT: event.timeStamp, speed: 0 }
}

function move(event: PointerEvent): void {
  if (!press || event.pointerId !== press.id) return
  const dx = event.clientX - press.x

  if (dragged.value === null) {
    const dy = Math.abs(event.clientY - press.y)
    if (Math.abs(dx) < SLACK && dy < SLACK) return
    if (dy >= Math.abs(dx)) { press = null; return }
    ;(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId)
    window.getSelection()?.removeAllRanges()
    swallowClick = true
  }

  const elapsed = event.timeStamp - press.lastT
  if (elapsed > 0) press.speed = (press.lastX - event.clientX) / elapsed
  press.lastX = event.clientX
  press.lastT = event.timeStamp

  const wanted = Math.max(0, press.from - dx)
  dragged.value = wanted > full.value ? full.value + (wanted - full.value) * RESISTANCE : wanted
}

function up(event: PointerEvent): void {
  if (!press || event.pointerId !== press.id) return
  // Held still before letting go: the last speed no longer counts
  const speed = event.timeStamp - press.lastT > 80 ? 0 : press.speed
  press = null
  if (dragged.value === null) return
  open.value = Math.abs(speed) > FLICK ? speed > 0 : dragged.value > full.value / 2
  dragged.value = null
}

function cancel(): void {
  press = null
  dragged.value = null
}

function onContentClick(event: MouseEvent): void {
  if (!swallowClick && !open.value) return
  if (!swallowClick) open.value = false
  swallowClick = false
  event.preventDefault()
  event.stopPropagation()
}

function select(event: MouseEvent, key: string): void {
  // With the keyboard the focus stays here, and it has to stay visible
  if (event.detail > 0) open.value = false
  emit('select', key)
}

function onFocusout(event: FocusEvent): void {
  if (!root.value?.contains(event.relatedTarget as Node | null)) open.value = false
}

function outside(event: Event): void {
  if (!root.value?.contains(event.target as Node)) open.value = false
}
function unlisten(): void { document.removeEventListener('pointerdown', outside, true) }

watch(open, (now) => {
  if (typeof document === 'undefined') return
  if (now) document.addEventListener('pointerdown', outside, true)
  else unlisten()
}, { immediate: true })
onBeforeUnmount(unlisten)
</script>

<template>
  <div
    ref="root"
    class="basekit-swipe"
    :class="{ 'basekit-swipe--dragging': dragged !== null }"
    :style="{ '--basekit-swipe': `${offset}px` }"
    data-test="swipe-row" :data-basekit-motion="motion"
    :data-open="open"
    @keydown.esc="open = false"
  >
    <div
      class="basekit-swipe__content"
      data-test="swipe-content"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="cancel"
      @click.capture="onContentClick"
      @dragstart.prevent
    >
      <slot />
    </div>
    <div class="basekit-swipe__actions" @focusin="open = true" @focusout="onFocusout">
      <button
        v-for="action in actions"
        :key="action.key"
        type="button"
        class="basekit-swipe__action"
        :style="{ background: action.color && action.color !== 'neutral' ? `var(--ui-${action.color})` : 'var(--ui-bg-inverted)' }"
        :data-test="`swipe-action-${action.key}`"
        @click="select($event, action.key)"
      >
        <UIcon v-if="action.icon" :name="action.icon" class="size-5 shrink-0" />
        <span>{{ action.label }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.basekit-swipe {
  position: relative;
  /* `clip`, not `hidden`: focusing an action must not scroll the row. */
  overflow: clip;
}
.basekit-swipe__content {
  position: relative;
  background: var(--ui-bg);
  transform: translateX(calc(var(--basekit-swipe) * -1));
  transition: transform calc(var(--basekit-motion) * var(--basekit-pace)) var(--basekit-ease);
  touch-action: pan-y;
}
.basekit-swipe__actions {
  position: absolute;
  inset-block: 0;
  right: 0;
  display: flex;
  width: var(--basekit-swipe);
  overflow: clip;
  transition: width calc(var(--basekit-motion) * var(--basekit-pace)) var(--basekit-ease);
}
.basekit-swipe--dragging {
  cursor: grabbing;
  user-select: none;
  -webkit-user-select: none;
}
.basekit-swipe--dragging .basekit-swipe__content,
.basekit-swipe--dragging .basekit-swipe__actions {
  transition: none;
}
.basekit-swipe__action {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  min-width: 0;
  overflow: clip;
  color: var(--ui-text-inverted);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}
.basekit-swipe__action:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -4px;
}
</style>
