<script setup lang="ts" generic="T">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { useBaseKitLabels } from '../composables/useBaseKit'
import { motionAt, type BaseKitMotion } from '../utils/motion'

/**
 * A list whose order the user decides, by dragging.
 *
 *   ⠿  New
 *   ⠿  In progress      ← grabbed at the grip, the others make room
 *   ⠿  Done
 *
 *   <BaseKitSortable :items="statuses" :label="s => s.name" class="divide-y" @reorder="save">
 *     <template #default="{ item }">{{ item.name }}</template>
 *   </BaseKitSortable>
 *
 * Only the grip starts a drag. The rest of the row stays free for links and
 * buttons, and on a touch screen for scrolling.
 *
 * While dragging, the rows are only shifted visually; the order changes once,
 * on drop. Reordering the DOM under the pointer would cost the grip its
 * pointer capture. `reorder` hands back the whole list in its new order. The
 * new order shows at once, and `items` has the last word: hand in the old list
 * again when saving fails, and the rows go back.
 *
 * Dragging alone would lock some people out, so the grip is a button: the
 * arrow keys move the row, Home and End take it to the ends, Escape drops a
 * row back where it came from. The new position is read out.
 */
const props = withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  items: T[]
  /** What identifies a row. */
  itemKey?: (item: T) => string | number
  /** Name of a row, for the grip and the announcement. */
  label?: (item: T) => string
  /** Hides the grips, the list is then only a list. */
  disabled?: boolean
  /** Rendered element; rows are `li`. */
  tag?: 'ul' | 'ol'
}>(), {
  itemKey: (item: T) => (item as { id: string | number }).id,
  label: () => '',
  disabled: false,
  tag: 'ul',
})

const emit = defineEmits<{ reorder: [items: T[]] }>()
defineSlots<{ default: (scope: { item: T, index: number }) => unknown }>()

const labels = useBaseKitLabels()
const order = shallowRef<T[]>([...props.items])
const root = useTemplateRef<HTMLElement>('root')
const spoken = ref('')

type Drag = { from: number, to: number, startY: number, dy: number, rows: { top: number, height: number }[] }
const drag = ref<Drag | null>(null)

watch(() => props.items, (items) => {
  drag.value = null
  order.value = [...items]
})

const rows = () => [...(root.value?.children ?? [])] as HTMLElement[]

/** How far a row stands from its place while another one is being dragged. */
const shifts = computed(() => {
  const d = drag.value
  if (!d) return []
  return order.value.map((_, i) => {
    if (i === d.from) return d.dy
    if (i > d.from && i <= d.to) return -d.rows[d.from]!.height
    if (i < d.from && i >= d.to) return d.rows[d.from]!.height
    return 0
  })
})

function start(event: PointerEvent, index: number) {
  if (event.button !== 0 || drag.value) return
  ;(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId)
  drag.value = {
    from: index, to: index, startY: event.pageY, dy: 0,
    rows: rows().map(el => ({ top: el.offsetTop, height: el.offsetHeight })),
  }
  window.addEventListener('keydown', escape, true)
}

function move(event: PointerEvent) {
  const d = drag.value
  if (!d) return
  const own = d.rows[d.from]!
  const last = d.rows.at(-1)!
  // A row does not leave its list
  const dy = Math.min(last.top + last.height - own.top - own.height, Math.max(d.rows[0]!.top - own.top, event.pageY - d.startY))
  const top = own.top + dy
  const middle = (r: { top: number, height: number }) => r.top + r.height / 2
  const above = d.rows.filter((r, i) => i < d.from && middle(r) <= top).length
  const below = d.rows.filter((r, i) => i > d.from && middle(r) < top + own.height).length
  drag.value = { ...d, dy, to: above + below }
}

function end(cancelled = false) {
  const d = drag.value
  if (!d) return
  window.removeEventListener('keydown', escape, true)
  drag.value = null
  // Where the row visibly is, seen from the place it now gets
  const own = d.rows[d.from]!
  const target = cancelled ? d.from : d.to
  const between = d.rows.slice(Math.min(d.from, target), Math.max(d.from, target) + 1).filter(r => r !== own).reduce((sum, r) => sum + r.height, 0)
  const rest = d.dy - (target > d.from ? between : -between)
  if (target !== d.from) commit(d.from, target)
  nextTick(() => settle(rows()[target], rest))
}

function escape(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  event.preventDefault()
  event.stopPropagation()
  end(true)
}
onBeforeUnmount(() => window.removeEventListener('keydown', escape, true))

function settle(el: HTMLElement | undefined, from: number) {
  const duration = 200 * motionAt(el).pace
  if (!el?.animate || !from || !duration) return
  el.animate([{ transform: `translateY(${from}px)` }, { transform: 'none' }], { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
}

function commit(from: number, to: number) {
  const next = [...order.value]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item!)
  order.value = next
  spoken.value = labels.value.reordered({ name: props.label(item!), position: to + 1, total: next.length })
  emit('reorder', next)
}

async function key(event: KeyboardEvent, index: number) {
  const last = order.value.length - 1
  const to = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: last }[event.key]
  if (to === undefined || drag.value) return
  event.preventDefault()
  if (to < 0 || to > last || to === index) return
  const tops = new Map(rows().map(el => [el, el.offsetTop]))
  commit(index, to)
  await nextTick()
  for (const el of rows()) settle(el, (tops.get(el) ?? el.offsetTop) - el.offsetTop)
  // Moving the node took the focus away
  rows()[to]?.querySelector<HTMLElement>('[data-test="sortable-grip"]')?.focus()
}
</script>

<template>
  <div>
    <component :is="tag" ref="root" v-bind="$attrs" class="basekit-sortable" :class="{ 'basekit-sortable--dragging': drag }" data-test="sortable" :data-basekit-motion="motion">
      <li
        v-for="(item, i) in order" :key="itemKey(item)" class="basekit-sortable__row"
        :class="{ 'basekit-sortable__row--held': drag?.from === i }"
        :style="shifts[i] ? { transform: `translateY(${shifts[i]}px)` } : undefined" data-test="sortable-row"
      >
        <button
          v-if="!disabled" type="button" class="basekit-sortable__grip" :aria-label="labels.reorder(label(item))" data-test="sortable-grip"
          @pointerdown="start($event, i)" @pointermove="move" @pointerup="end()" @pointercancel="end(true)" @keydown="key($event, i)"
        >
          <UIcon name="i-lucide-grip-vertical" class="size-4" />
        </button>
        <div class="min-w-0 flex-1"><slot :item="item" :index="i" /></div>
      </li>
    </component>
    <span class="sr-only" aria-live="polite">{{ spoken }}</span>
  </div>
</template>

<script lang="ts">
export default { inheritAttrs: false }
</script>

<style scoped>
.basekit-sortable { position: relative; }
.basekit-sortable__row {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  background: var(--ui-bg);
}
.basekit-sortable__grip {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2.25rem;
  border-radius: var(--ui-radius);
  color: var(--ui-text-dimmed);
  cursor: grab;
  /* Without it the browser takes the gesture for scrolling. */
  touch-action: none;
  transition: color calc(160ms * var(--basekit-fade)) linear;
}
.basekit-sortable__grip:hover { color: var(--ui-text); }
.basekit-sortable__grip:focus-visible { outline: 2px solid var(--basekit-accent); outline-offset: -2px; }

.basekit-sortable--dragging { user-select: none; }
.basekit-sortable--dragging .basekit-sortable__row { transition: transform calc(var(--basekit-motion) * var(--basekit-pace)) var(--basekit-ease-move); }
.basekit-sortable--dragging .basekit-sortable__row--held {
  z-index: 1;
  position: relative;
  border-color: transparent;
  border-radius: var(--ui-radius);
  box-shadow: var(--basekit-shadow-lifted);
  transition: none;
}
.basekit-sortable--dragging .basekit-sortable__grip { cursor: grabbing; }

@media (pointer: coarse) {
  .basekit-sortable__grip { width: 2.75rem; height: 2.75rem; }
}
</style>
