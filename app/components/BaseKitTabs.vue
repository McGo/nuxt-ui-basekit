<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from '#imports'
import { motionAt, type BaseKitMotion } from '../utils/motion'
import BaseKitTabRow from './BaseKitTabRow.vue'

/**
 * Splits a page into sections — settings groups, say, and anything else that
 * gets unwieldy once there are many fields.
 *
 * One named slot per tab, keyed by its `key`. The active tab is optionally
 * driven through `v-model`; without it the first one wins.
 *
 *   <BaseKitTabs :items="[
 *     { key: 'general', label: 'General', icon: 'i-lucide-settings' },
 *     { key: 'access',  label: 'Access',  icon: 'i-lucide-lock' },
 *   ]">
 *     <template #general> … </template>
 *     <template #access>  … </template>
 *   </BaseKitTabs>
 *
 * Deep linking: with `hash-nav` the active tab becomes addressable through the
 * URL fragment (`…/page#access`). On load a matching hash wins; switching tabs
 * writes the hash through `router.replace`, so the history stays clean. With
 * several tabsets on one page, run only ONE of them with `hash-nav`.
 *
 * The hash is applied `onMounted` on purpose. The server never sees it —
 * browsers do not send it — and a first client render that differs from the
 * server's tears the hydration apart: the marker sat on one tab while the
 * content came from another. For the same reason it goes through `select()`,
 * so a bound `v-model` learns about the tab from the hash.
 *
 * The line under the active tab glides to the next one and the content fades
 * in. The tab a page opens with, by hash for example, simply stands there.
 *
 * Tabs that do not fit into one line move into a menu at the end, see
 * `BaseKitTabRow`.
 *
 * Accessibility: tablist/tab/tabpanel roles, left and right arrow keys switch.
 *
 * Layout convention: do NOT wrap the tab bar in a `UCard` — tabs and content
 * sit directly on the page. Finer structure per tab (groups, fieldsets,
 * individual cards) belongs INSIDE the respective slot.
 */
const props = withDefaults(defineProps<{
  /** Tab definitions; their order is the display order. */
  items: Array<{ key: string, label: string, icon?: string, badge?: string | number | null }>
  /** Key of the active tab (v-model). Unbound, the first tab becomes active. */
  modelValue?: string
  /** Make the active tab addressable through the URL fragment (`#<key>`). */
  hashNav?: boolean
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
}>(), {
  modelValue: undefined,
  hashNav: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const route = useRoute()
const router = useRouter()

/** A valid tab key from the current URL fragment, otherwise null. */
function keyFromHash(): string | null {
  if (!props.hashNav) return null
  const key = String(route.hash ?? '').replace(/^#/, '')
  return props.items.some(i => i.key === key) ? key : null
}

// Only what the row knows: a caller's item may carry a `to` of its own.
const tabs = computed(() => props.items.map(({ key, label, icon, badge }) => ({ key, label, icon, badge })))

const active = ref<string>(props.modelValue ?? props.items[0]?.key ?? '')

const root = useTemplateRef<HTMLElement>('root')
/** The next change belongs to the opening of the page and does not move. */
const quiet = ref(false)

const FADE = 200

// The row moves its line itself, here only the content fades in.
watch(active, async () => {
  const still = quiet.value
  await nextTick()
  quiet.value = false
  if (still) return
  const { fade } = motionAt(root.value)
  if (fade) root.value?.querySelector(':scope > [role="tabpanel"]')?.animate?.({ opacity: [0, 1] }, { duration: FADE * fade, easing: 'ease-out' })
})

/** Did the user choose themselves? Then their choice beats the hash. */
const picked = ref(false)

// Apply the hash on the client only — see the comment at the top.
onMounted(() => applyHash())

// v-model coming in: take the selection from outside.
watch(() => props.modelValue, (next) => {
  if (next !== undefined && next !== active.value) active.value = next
})

// The hash changed — a direct link, back or forward — so activate that tab.
watch(() => route.hash, () => {
  const key = keyFromHash()
  if (key !== null && key !== active.value) active.value = key
})

// The items changed. Two cases: the tab named in the hash only appears now —
// permission-dependent tabs arrive late — in which case take it, as long as
// the user has not chosen themselves. Otherwise, if the active tab disappears,
// fall back to the first.
watch(() => props.items, (items) => {
  if (!picked.value && applyHash()) return
  if (!items.some(i => i.key === active.value)) active.value = items[0]?.key ?? ''
})

/**
 * Take the tab from the hash if it matches an item and is not already active.
 * Does not count as a user choice. Returns `true` when it switched.
 */
function applyHash(): boolean {
  const key = keyFromHash()
  if (key === null || key === active.value) return false
  quiet.value = true
  active.value = key
  emit('update:modelValue', key)
  return true
}

function select(key: string): void {
  picked.value = true
  active.value = key
  emit('update:modelValue', key)

  if (props.hashNav && String(route.hash ?? '').replace(/^#/, '') !== key) {
    router.replace({ hash: `#${key}` })
  }
}
</script>

<template>
  <div ref="root" class="basekit-tabs" :data-basekit-motion="motion">
    <BaseKitTabRow
      :items="tabs"
      :active="active"
      :still="quiet"
      id-prefix="basekit-tab"
      @select="select"
    />
    <div
      role="tabpanel"
      :aria-labelledby="`basekit-tab-${active}`"
      class="pt-4"
    >
      <slot :name="active" />
    </div>
  </div>
</template>
