<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRoute } from '#imports'
import { NuxtLink } from '#components'
import { useBaseKitLabels } from '../composables/useBaseKit'
import { motionAt } from '../utils/motion'
import { fitTabs, matchPath } from '../utils/tab-row'

/**
 * A row of tabs that never scrolls and never wraps.
 *
 *  ┌──────────────────────────────────────────────────────────┐
 *  │  Trips   Projects   People   Contracts   More ▾          │
 *  └────────────────────────────────────────────┬─────────────┤
 *                                               │ Products    │
 *                                               │ Partners    │
 *                                               └─────────────┘
 *
 * A row that scrolls sideways hides its last tabs behind a scrollbar, and one
 * that wraps moves everything below it. This one measures: what does not fit
 * goes into a menu at the end.
 *
 * The order never changes. When the active tab sits in the menu, the button
 * takes its name and the line under it, so the row always says where one is.
 * There is no breakpoint: the width of the row decides, and in a very narrow
 * one only the button is left.
 *
 * Two kinds, depending on the items:
 *
 * - Every item has a `to`: a navigation with real links. Without `active` the
 *   longest match on the current path is the active one.
 * - Otherwise tabs that report `select`. The caller sets `active`.
 *
 * On the server all tabs are rendered and the ones that do not fit are cut
 * off, until the first measurement right after mounting.
 *
 *   <BaseKitTabRow label="Hosting" :items="[
 *     { key: 'sites', label: 'Websites', icon: 'i-lucide-globe', to: '/hosting/sites' },
 *     { key: 'servers', label: 'Servers', icon: 'i-lucide-server', to: '/hosting/servers' },
 *   ]" />
 *
 * `BaseKitTabs` and `BaseKitSectionTabs` draw their rows with it.
 */
export interface BaseKitTabRowItem {
  key: string
  label: string
  icon?: string
  /** Count or short text next to the label. Empty, `0` and `null` show nothing. */
  badge?: string | number | null
  /** Route of the tab. Set it on all items or on none. */
  to?: string | Record<string, unknown>
}

const props = withDefaults(defineProps<{
  items: BaseKitTabRowItem[]
  /** Key of the active tab. */
  active?: string
  /** Accessible name of the row. */
  label?: string
  size?: 'sm' | 'md'
  /** The line along the lower edge. Switch it off when a frame draws one. */
  bordered?: boolean
  /** Tabs get `<prefix>-<key>` as id, for the panel that belongs to them. */
  idPrefix?: string
  /** Prefix of the `data-test` of each tab. */
  testPrefix?: string
  /** The next change of `active` does not move, on opening a page for example. */
  still?: boolean
}>(), {
  active: undefined,
  label: undefined,
  size: 'md',
  bordered: true,
  idPrefix: undefined,
  testPrefix: 'tab',
  still: false,
})

const emit = defineEmits<{ select: [key: string] }>()

const route = useRoute()
const labels = useBaseKitLabels()

const links = computed(() => props.items.length > 0 && props.items.every(i => i.to))
const activeKey = computed(() => props.active ?? (links.value ? matchPath(String(route.path ?? ''), props.items)?.key : undefined))
const activeIndex = computed(() => props.items.findIndex(i => i.key === activeKey.value))

function showsBadge(badge: BaseKitTabRowItem['badge']): boolean {
  return badge !== undefined && badge !== null && badge !== '' && badge !== 0
}

// --- What fits ---------------------------------------------------------------

const root = useTemplateRef<HTMLElement>('root')
const list = useTemplateRef<HTMLElement>('list')
const ghost = useTemplateRef<HTMLElement>('ghost')
const measured = ref(false)
const visible = ref(props.items.length)

const hidden = computed(() => props.items.slice(visible.value))
/** The active tab, if it sits in the menu. */
const inMenu = computed(() => hidden.value.find(i => i.key === activeKey.value))

const tabElements = () => [...(list.value?.children ?? [])] as HTMLElement[]

// Tabs in the menu stay in the document, out of the flow and invisible. That
// way every width can be read at any time, and nothing has to be shown first.
function measure(): void {
  if (!root.value || !ghost.value) return
  // `getBoundingClientRect` would do for fractions, but shrinks along with a
  // scaled parent, a dialog that opens for example. One pixel each covers it.
  const widths = tabElements().map(el => el.offsetWidth + (el.offsetWidth ? 1 : 0))
  const arrow = ghost.value.querySelector<HTMLElement>('[data-arrow]')
  const px = (value: string) => Number.parseFloat(value) || 0
  const style = getComputedStyle(root.value)
  visible.value = fitTabs({
    widths,
    available: root.value.clientWidth - px(style.paddingLeft) - px(style.paddingRight),
    gap: px(style.columnGap),
    more: ghost.value.offsetWidth + 1,
    arrow: (arrow?.offsetWidth ?? 0) + px(getComputedStyle(ghost.value).columnGap),
    active: activeIndex.value,
  })
  measured.value = true
}

let observer: ResizeObserver | undefined

// The row, and every tab: a font that arrives late or a count that grows
// changes what fits just like a narrower window does.
function observe(): void {
  if (typeof ResizeObserver === 'undefined' || !root.value) return
  observer?.disconnect()
  observer ??= new ResizeObserver(() => measure())
  observer.observe(root.value)
  for (const el of tabElements()) observer.observe(el)
}

onMounted(() => {
  measure()
  observe()
})
onBeforeUnmount(() => observer?.disconnect())

watch(() => props.items, () => {
  measure()
  observe()
}, { flush: 'post' })

// --- The line ------------------------------------------------------------------

const GLIDE = 320

// The line belongs to the active tab, so it is right without measuring, on the
// server and after a resize. Only for the way it starts where the old one was,
// also when that one was still on its way.
watch(activeKey, async () => {
  const line = () => root.value?.querySelector<HTMLElement>('[data-tab-line]')
  const old = line()?.getBoundingClientRect()
  const still = props.still
  // Which tab gives the button its name decides how much room it needs
  measure()
  await nextTick()
  const el = line()
  if (still || !old || !el?.animate) return

  const { pace } = motionAt(root.value)
  const now = el.getBoundingClientRect()
  if (!pace || !now.width) return
  el.animate(
    [{ transform: `translate(${old.left - now.left}px, ${old.top - now.top}px) scaleX(${old.width / now.width})` }, { transform: 'none' }],
    { duration: GLIDE * pace, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  )
})

// --- Choosing ------------------------------------------------------------------

const menu = computed(() => hidden.value.map(i => ({
  label: i.label,
  icon: i.icon,
  badge: i.badge,
  'class': i.key === activeKey.value ? 'font-semibold' : undefined,
  'aria-current': i.key === activeKey.value ? (links.value ? 'page' as const : 'true' as const) : undefined,
  'data-test': `${props.testPrefix}-menu-${i.key}`,
  // `active` belongs to the link inside; left to itself it would compare
  // addresses without the query and light up several at once.
  active: i.key === activeKey.value,
  ...(links.value ? { to: i.to } : { onSelect: () => emit('select', i.key) }),
})))

/** Left and right walk through all tabs, also through those in the menu. */
async function onKey(e: KeyboardEvent): Promise<void> {
  if (links.value || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return
  const count = props.items.length
  if (!count) return
  e.preventDefault()
  const next = props.items[(activeIndex.value + (e.key === 'ArrowRight' ? 1 : -1) + count) % count]!
  emit('select', next.key)
  await nextTick()
  await nextTick()
  root.value?.querySelector<HTMLElement>('[data-current]')?.focus()
}
</script>

<template>
  <div
    ref="root"
    class="basekit-tab-row"
    :class="{ 'basekit-tab-row--bordered': bordered, 'basekit-tab-row--sm': size === 'sm', 'basekit-tab-row--measured': measured }"
    @keydown="onKey"
  >
    <component
      :is="links ? 'nav' : 'div'"
      ref="list"
      class="basekit-tab-row-list"
      :class="{ 'basekit-tab-row-list--empty': visible === 0 }"
      :role="links ? undefined : 'tablist'"
      :aria-label="label"
    >
      <component
        :is="links ? NuxtLink : 'button'"
        v-for="(item, i) in items"
        :id="idPrefix ? `${idPrefix}-${item.key}` : undefined"
        :key="item.key"
        v-bind="links
          ? { 'to': item.to, 'aria-current': item.key === activeKey ? 'page' : undefined }
          : { 'type': 'button', 'role': 'tab', 'aria-selected': item.key === activeKey, 'tabindex': item.key === activeKey ? 0 : -1 }"
        class="basekit-tab-row-tab"
        :data-active="item.key === activeKey ? '' : undefined"
        :data-current="item.key === activeKey && i < visible ? '' : undefined"
        :data-hidden="i >= visible ? '' : undefined"
        :data-test="`${testPrefix}-${item.key}`"
        @click="!links && emit('select', item.key)"
      >
        <UIcon v-if="item.icon" :name="item.icon" class="basekit-tab-row-icon" />
        {{ item.label }}
        <span v-if="showsBadge(item.badge)" class="basekit-tab-row-badge">{{ item.badge }}</span>
        <!-- A border, because a background is lost in the high contrast mode. -->
        <span v-if="item.key === activeKey && i < visible" data-tab-line class="basekit-tab-row-line" aria-hidden="true" />
      </component>
    </component>

    <UDropdownMenu v-if="hidden.length" :items="menu" :modal="false" :content="{ align: 'end' }">
      <button
        type="button"
        class="basekit-tab-row-tab basekit-tab-row-more"
        :data-active="inMenu ? '' : undefined"
        :data-current="inMenu ? '' : undefined"
        :aria-label="inMenu ? `${inMenu.label}, ${labels.more}` : undefined"
        :data-test="`${testPrefix}-more`"
      >
        <UIcon v-if="inMenu?.icon" :name="inMenu.icon" class="basekit-tab-row-icon" />
        <span class="basekit-tab-row-name">{{ inMenu?.label ?? labels.more }}</span>
        <span v-if="inMenu && showsBadge(inMenu.badge)" class="basekit-tab-row-badge">{{ inMenu.badge }}</span>
        <UIcon name="i-lucide-chevron-down" class="basekit-tab-row-icon" />
        <span v-if="inMenu" data-tab-line class="basekit-tab-row-line" aria-hidden="true" />
      </button>
      <template #item-trailing="{ item }">
        <span v-if="showsBadge(item.badge)" class="basekit-tab-row-badge">{{ item.badge }}</span>
      </template>
    </UDropdownMenu>

    <!-- Only there to be measured. -->
    <span ref="ghost" class="basekit-tab-row-tab basekit-tab-row-ghost" data-hidden aria-hidden="true">
      {{ labels.more }}<span data-arrow class="basekit-tab-row-icon" />
    </span>
  </div>
</template>

<style scoped>
@layer components {
  .basekit-tab-row {
    position: relative;
    display: flex;
    column-gap: 0.25rem;
    min-width: 0;
    /* Until the first measurement. `clip` and not `hidden`: the latter makes a
       scroll container, and then the line below the tabs scrolls as well. */
    overflow-x: clip;
  }

  .basekit-tab-row--bordered {
    border-bottom: 1px solid var(--ui-border);
  }

  .basekit-tab-row-list {
    display: flex;
    column-gap: inherit;
    flex-shrink: 0;
  }

  /* Without a visible tab the list must not leave a gap before the button. */
  .basekit-tab-row-list--empty {
    margin-inline-end: -0.25rem;
  }

  .basekit-tab-row-tab {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    column-gap: 0.375rem;
    /* Room for the line, which covers the border of the row */
    margin-bottom: -1px;
    padding: 0.5rem 0.75rem calc(0.5rem + 2px);
    font-size: 0.875rem;
    line-height: 1.25rem;
    font-weight: 500;
    white-space: nowrap;
    color: var(--ui-text-muted);
    cursor: pointer;
    transition: color calc(150ms * var(--basekit-fade));
  }

  .basekit-tab-row--sm .basekit-tab-row-tab {
    padding: 0.375rem 0.625rem calc(0.375rem + 2px);
    font-size: 0.8125rem;
  }

  .basekit-tab-row-tab:hover {
    color: var(--ui-text-highlighted);
  }

  .basekit-tab-row-tab[data-active] {
    color: var(--basekit-tab-active);
  }

  .basekit-tab-row-tab:focus-visible {
    outline: 2px solid var(--basekit-tab-line);
    outline-offset: -2px;
    border-radius: var(--ui-radius);
  }

  .basekit-tab-row-tab[data-hidden] {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0;
    width: max-content;
    visibility: hidden;
  }

  .basekit-tab-row-more {
    flex-shrink: 1;
    min-width: 0;
  }

  .basekit-tab-row-name {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .basekit-tab-row-icon {
    width: 1rem;
    height: 1rem;
    flex-shrink: 0;
  }

  .basekit-tab-row-badge {
    padding: 0 0.375rem;
    border-radius: 999px;
    background: var(--ui-bg-accented);
    color: var(--ui-text);
    font-size: 0.6875rem;
    font-weight: 600;
    line-height: 1.125rem;
  }

  .basekit-tab-row-line {
    position: absolute;
    inset-inline: 0;
    bottom: 0;
    border-bottom: 2px solid var(--basekit-tab-line);
    transform-origin: left;
    pointer-events: none;
  }
}
</style>
