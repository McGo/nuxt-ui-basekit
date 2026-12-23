<script setup lang="ts">
/**
 * All components to look at: a list on the left, what is new at the top.
 *
 * The samples are those of `index.vue`, which stays the plain source of the
 * screenshots. This page only puts headings and a list around them, so a
 * component added there shows up here by itself. `NEW` is kept by hand and
 * emptied with a release.
 */
import type { BaseKitMotion } from 'nuxt-ui-basekit/app/utils/motion'
import Samples from './index.vue'

const NEW = [
  'BaseKitActionButton', 'BaseKitIconSwap', 'BaseKitHoldButton', 'BaseKitSwipeRow',
  'BaseKitThemeToggle', 'BaseKitPending-skeleton', 'BaseKitExpandCard', 'BaseKitNumber-roll',
  'BaseKitReveal-mask', 'useOptimistic', 'BaseKitReveal-settle', 'BaseKitProgressButton',
  'BaseKitSearchExpand', 'BaseKitAvatarStack', 'flyTo',
]

/** Existing ones that behave differently since the last release. */
const CHANGED = [
  'BaseKitTabs', 'BaseKitPageBar', 'BaseKitPullToRefresh', 'BaseKitFileUpload', 'BaseKitChoiceCard-change',
  'BaseKitChart-values', 'BaseKitCheckButton', 'BaseKitStrike', 'BaseKitCollapse',
]

const names = ref<string[]>([])
const search = ref('')
const onlyNew = ref(false)
const current = ref('')
const LEVELS: BaseKitMotion[] = ['none', 'light', 'enhanced', 'max']
const motion = ref<BaseKitMotion>('enhanced')
useHead({ htmlAttrs: { 'data-basekit-motion': motion } })
const stage = useTemplateRef<HTMLElement>('stage')

const isNew = (name: string) => NEW.includes(name) || CHANGED.includes(name)
const matches = (name: string) => (!onlyNew.value || isNew(name)) && name.toLowerCase().includes(search.value.trim().toLowerCase())
const title = (name: string) => name.replace('BaseKit', '').replace('-trigger', '').replace('-', ' · ')
const fresh = computed(() => names.value.filter(n => isNew(n) && matches(n)))
const rest = computed(() => names.value.filter(n => !isNew(n) && matches(n)).sort((a, b) => a.localeCompare(b)))

const blocks = () => [...(stage.value?.querySelectorAll<HTMLElement>('[data-shot]') ?? [])]

function show(name: string) {
  blocks().find(b => b.dataset.shot === name)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

let observer: IntersectionObserver | undefined
onMounted(() => {
  observer = new IntersectionObserver((entries) => {
    const seen = entries.find(e => e.isIntersecting)
    if (seen) current.value = (seen.target as HTMLElement).dataset.shot!
  }, { rootMargin: '-10% 0px -75% 0px' })
  for (const block of blocks()) {
    const name = block.dataset.shot!
    names.value.push(name)
    block.dataset.title = title(name)
    if (isNew(name)) block.dataset.new = NEW.includes(name) ? 'new' : 'changed'
    observer.observe(block)
  }
})
onBeforeUnmount(() => observer?.disconnect())

watch([search, onlyNew], () => {
  for (const block of blocks()) block.hidden = !matches(block.dataset.shot!)
})
</script>

<template>
  <div class="gallery lg:grid lg:grid-cols-[16rem_1fr]">
    <aside class="space-y-4 border-default p-5 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-e">
      <div>
        <h1 class="text-lg font-semibold">BaseKit</h1>
        <p class="text-sm text-muted">{{ names.length }} samples, {{ NEW.length }} new, {{ CHANGED.length }} changed</p>
      </div>
      <UInput v-model="search" icon="i-lucide-search" placeholder="Search" class="w-full" />
      <USwitch v-model="onlyNew" label="New and changed only" />
      <div>
        <p id="gallery-motion" class="mb-1 text-xs font-medium text-muted">Motion</p>
        <div role="group" aria-labelledby="gallery-motion" class="grid grid-cols-4 gap-1 rounded-md bg-elevated p-1" data-test="motion-level">
          <button
            v-for="level in LEVELS" :key="level" type="button" class="rounded px-1 py-1 text-xs capitalize"
            :class="motion === level ? 'bg-default font-medium text-highlighted shadow-sm' : 'text-muted'"
            :aria-pressed="motion === level" @click="motion = level"
          >{{ level }}</button>
        </div>
      </div>
      <nav class="hidden space-y-4 text-sm lg:block">
        <div v-for="group in [{ label: 'New and changed', items: fresh }, { label: 'Existing', items: rest }]" v-show="group.items.length" :key="group.label">
          <p class="mb-1 px-2 text-xs font-medium text-muted">{{ group.label }}</p>
          <button
            v-for="name in group.items" :key="name" type="button"
            class="block w-full rounded-md px-2 py-1 text-start hover:bg-elevated"
            :class="current === name ? 'bg-elevated font-medium' : 'text-toned'"
            @click="show(name)"
          >{{ title(name) }}</button>
        </div>
      </nav>
    </aside>
    <main ref="stage" class="min-w-0">
      <Samples />
    </main>
  </div>
</template>

<style>
.gallery > main > div {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.gallery > main > div > * { margin: 0; }
.gallery [data-shot] {
  scroll-margin-top: 1.5rem;
  border: 1px solid var(--ui-border);
}
.gallery [data-shot][hidden] { display: none; }
.gallery [data-title]::before {
  display: block;
  flex: 0 0 100%;
  grid-column: 1 / -1;
  margin-bottom: 1rem;
  color: var(--ui-text-muted);
  font-size: 0.8125rem;
  font-weight: 500;
  content: attr(data-title);
}
.gallery .shot.flex { flex-wrap: wrap; }
/* The bar pulls itself up by 1.5rem and would cover the heading. */
.gallery [data-shot='BaseKitPageBar']::before { margin-bottom: 2.5rem; }
/* What is new comes first and carries the accent. */
.gallery [data-new] {
  order: -1;
  border-color: var(--ui-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-primary) 18%, transparent);
}
.gallery [data-new]::before {
  color: var(--ui-text-highlighted);
  content: attr(data-title) "  ·  " attr(data-new);
}
</style>
