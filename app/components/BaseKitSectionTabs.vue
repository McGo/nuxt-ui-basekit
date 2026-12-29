<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from '#imports'
import { useBaseKitLabels } from '../composables/useBaseKit'
import { matchPath } from '../utils/tab-row'
import BaseKitTabRow from './BaseKitTabRow.vue'

/**
 * Sections and sub-sections of one record — a customer, a project, anything
 * that has more to show than fits on one page.
 *
 *  ┌──────────────────────────────────────────────────────────┐
 *  │  Overview   Work & time   Communication   Finance        │  ← sections
 *  └──────────────────────────────────────────────────────────┘
 *     Tasks   Time                                              ← sub-sections
 *     … content of Work & time › Time …
 *
 * Two levels, because a record with fifteen tabs in one row does not fit on a
 * laptop and hides the last five. The sections
 * stay few and always in the same order; a section with more than one thing
 * in it gets a second, quieter row. A section with a single sub-section shows
 * no second row — one tab to choose from is not a choice.
 *
 * Where the selection lives is the caller's decision:
 *
 * - `mode="query"` (default): `?section=…&sub=…` on the current page. The
 *   content is drawn by the caller in the default slot, which receives
 *   `{ section, sub }`. Links from elsewhere can point straight at a
 *   sub-section, and the back button walks through what was opened.
 * - `mode="route"`: every sub-section is a page of its own and carries its
 *   `to`. Active is what matches the current path (longest match wins); the
 *   content is the caller's `<NuxtPage />` in the default slot. For records
 *   whose tabs already are child routes and should stay addressable.
 *
 * Old addresses: `legacy` rewrites a former query parameter once on mount,
 * e.g. `{ param: 'tab', map: { time: ['work', 'time'] } }` turns `?tab=time`
 * into `?section=work&sub=time`. Links in mails, chat messages and bookmarks
 * keep working after the tabs were regrouped.
 *
 * Neither row scrolls or wraps: what does not fit moves into a menu at the end
 * (`BaseKitTabRow`). On a phone that leaves a section or two and the menu.
 *
 * Styling: the bar is plain; the caller frames it. The slot `bar-top` sits
 * inside the bar above the links — room for an accent line or a hint. The
 * links keep half a rem from the edge, for a bar with a frame; with a line only,
 * `--basekit-section-tabs-inset: 0rem` aligns them with the row below.
 */
export interface BaseKitSubSection {
  key: string
  label: string
  /** Target in `mode="route"`. */
  to?: string
  /** Count or short text next to the label. Empty, `0` and `null` show nothing. */
  badge?: string | number | null
}

export interface BaseKitSection {
  key: string
  label: string
  icon?: string
  badge?: string | number | null
  /** At least one. With exactly one the second row is not shown. */
  children: BaseKitSubSection[]
}

const props = withDefaults(defineProps<{
  items: BaseKitSection[]
  mode?: 'query' | 'route'
  /** Names of the query parameters in `mode="query"`. */
  queryKeys?: { section: string, sub: string }
  /** Former query parameter and where its values go now. */
  legacy?: { param: string, map: Record<string, [string, string?]> }
  /** Class for the bar that holds the section links. */
  barClass?: string
}>(), {
  mode: 'query',
  queryKeys: () => ({ section: 'section', sub: 'sub' }),
  legacy: undefined,
  barClass: '',
})

const route = useRoute()
const router = useRouter()
const labels = useBaseKitLabels()

// --- Active section and sub-section ---------------------------------------

function fromPath(): { section?: BaseKitSection, sub?: string } {
  const all = props.items.flatMap(section => section.children.map(c => ({ section, sub: c.key, to: c.to })))
  return matchPath(String(route.path ?? ''), all) ?? {}
}

const activeSection = computed<BaseKitSection | undefined>(() => {
  if (props.mode === 'route') return fromPath().section ?? props.items[0]
  const key = String(route.query?.[props.queryKeys.section] ?? '')
  return props.items.find(s => s.key === key) ?? props.items[0]
})

const activeSub = computed<string | undefined>(() => {
  const s = activeSection.value
  if (!s) return undefined
  if (props.mode === 'route') return fromPath().sub ?? s.children[0]?.key
  const key = String(route.query?.[props.queryKeys.sub] ?? '')
  return s.children.some(c => c.key === key) ? key : s.children[0]?.key
})

onMounted(() => {
  if (props.mode !== 'query' || !props.legacy) return
  const old = route.query?.[props.legacy.param]
  if (typeof old !== 'string' || route.query?.[props.queryKeys.section]) return
  const target = props.legacy.map[old]
  if (!target) return
  const { [props.legacy.param]: _dropped, ...rest } = route.query
  router.replace({
    query: {
      ...rest,
      [props.queryKeys.section]: target[0],
      ...(target[1] ? { [props.queryKeys.sub]: target[1] } : {}),
    },
  })
})

// --- Targets ----------------------------------------------------------------

function sectionTarget(s: BaseKitSection) {
  if (props.mode === 'route') return s.children[0]?.to ?? ''
  // The first section is the landing view and needs no parameter.
  if (s.key === props.items[0]?.key) return { path: route.path, query: {} }
  return { path: route.path, query: { [props.queryKeys.section]: s.key } }
}

const sectionTabs = computed(() => props.items.map(s => ({
  key: s.key,
  label: s.label,
  icon: s.icon,
  badge: s.badge,
  to: sectionTarget(s),
})))

/** Real links in `mode="route"`; in the query a choice replaces the entry in the history. */
const subTabs = computed(() => {
  const s = activeSection.value
  if (!s || s.children.length < 2) return []
  return s.children.map(c => ({
    key: c.key,
    label: c.label,
    badge: c.badge,
    ...(props.mode === 'route' ? { to: c.to } : {}),
  }))
})

function chooseSub(key: string) {
  const s = activeSection.value
  if (s) router.replace({ path: route.path, query: { [props.queryKeys.section]: s.key, [props.queryKeys.sub]: key } })
}
</script>

<template>
  <div class="basekit-section-tabs" data-test="section-tabs">
    <div class="basekit-section-tabs-bar" :class="barClass">
      <slot name="bar-top" />
      <BaseKitTabRow
        class="basekit-section-tabs-row"
        :items="sectionTabs"
        :active="activeSection?.key"
        :label="labels.sections"
        :bordered="false"
        test-prefix="section"
        data-test="section-links"
      />
    </div>

    <BaseKitTabRow
      v-if="subTabs.length"
      :key="activeSection?.key"
      :items="subTabs"
      :active="activeSub"
      :label="activeSection?.label"
      size="sm"
      test-prefix="sub"
      data-test="sub-tabs"
      @select="chooseSub"
    />

    <slot :section="activeSection?.key" :sub="activeSub" />
  </div>
</template>

<style scoped>
@layer components {
  .basekit-section-tabs {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .basekit-section-tabs-row {
    padding-inline: var(--basekit-section-tabs-inset, 0.5rem);
  }
}
</style>
