<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from '#imports'
import { motionAt, type BaseKitMotion } from '../utils/motion'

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
 * Accessibility: tablist/tab/tabpanel roles, left and right arrow keys switch.
 *
 * Layout convention: do NOT wrap the tab bar in a `UCard` — tabs and content
 * sit directly on the page. Finer structure per tab (groups, fieldsets,
 * individual cards) belongs INSIDE the respective slot.
 */
const props = withDefaults(defineProps<{
  /** Tab definitions; their order is the display order. */
  items: Array<{ key: string, label: string, icon?: string }>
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

const active = ref<string>(props.modelValue ?? props.items[0]?.key ?? '')

const root = useTemplateRef<HTMLElement>('root')
/** The next change belongs to the opening of the page and does not move. */
let quiet = false

const GLIDE = 320
const FADE = 200

// The line belongs to the active tab, so it is right without measuring, on the
// server and after a resize. Only for the way it starts where the old one was,
// also when that one was still on its way.
watch(active, async () => {
  const line = () => root.value?.querySelector<HTMLElement>('[data-tab-line]')
  const old = line()?.getBoundingClientRect()
  const still = quiet
  quiet = false
  await nextTick()
  const el = line()
  if (still || !old || !el?.animate) return

  const { pace, fade } = motionAt(root.value)
  const now = el.getBoundingClientRect()
  if (pace && now.width) {
    el.animate(
      [{ transform: `translate(${old.left - now.left}px, ${old.top - now.top}px) scaleX(${old.width / now.width})` }, { transform: 'none' }],
      { duration: GLIDE * pace, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
  }
  if (fade) root.value?.querySelector(':scope > [role="tabpanel"]')?.animate({ opacity: [0, 1] }, { duration: FADE * fade, easing: 'ease-out' })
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
  quiet = true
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

const activeIndex = computed(() => props.items.findIndex(i => i.key === active.value))

function onKey(e: KeyboardEvent): void {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
  e.preventDefault()
  const len = props.items.length
  if (len === 0) return
  const dir = e.key === 'ArrowRight' ? 1 : -1
  const next = (activeIndex.value + dir + len) % len
  select(props.items[next]!.key)
}
</script>

<template>
  <div ref="root" class="basekit-tabs" :data-basekit-motion="motion">
    <div
      role="tablist"
      class="flex flex-wrap gap-1 border-b border-neutral-200 dark:border-neutral-800"
      @keydown="onKey"
    >
      <button
        v-for="item in items"
        :id="`basekit-tab-${item.key}`"
        :key="item.key"
        type="button"
        role="tab"
        :aria-selected="item.key === active"
        :tabindex="item.key === active ? 0 : -1"
        class="relative -mb-px inline-flex items-center gap-1.5 border-b-2 border-transparent px-3 py-2 text-sm font-medium transition-colors duration-[calc(150ms*var(--basekit-fade))]"
        :class="item.key === active
          ? 'text-primary-700 dark:text-primary-300'
          : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'"
        @click="select(item.key)"
      >
        <UIcon v-if="item.icon" :name="item.icon" class="size-4" />
        {{ item.label }}
        <!-- A border, because a background is lost in the high contrast mode. -->
        <span v-if="item.key === active" data-tab-line class="pointer-events-none absolute inset-x-0 -bottom-0.5 origin-left border-b-2 border-primary-500" aria-hidden="true" />
      </button>
    </div>

    <div
      role="tabpanel"
      :aria-labelledby="`basekit-tab-${active}`"
      class="pt-4"
    >
      <slot :name="active" />
    </div>
  </div>
</template>
