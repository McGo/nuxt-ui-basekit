<script setup lang="ts">
import { nextTick, useId, useTemplateRef, watch } from 'vue'
import { useBaseKitLabels } from '../composables/useBaseKit'
import type { BaseKitMotion } from '../utils/motion'

/**
 * A magnifier that widens into a search field.
 *
 *   <BaseKitSearchExpand v-model="query" placeholder="Search pages" />
 *
 * For a bar with little room where searching is the exception. The icon stays
 * where it is and becomes the front of the field. Leaving the empty field
 * closes it; with text in it, it stays open, because a filter nobody sees looks
 * like missing entries. Escape first clears, then closes.
 *
 * Where people search all the time the field belongs in the open, as in
 * `BaseKitDataTable`: every click to get to it is one too many.
 *
 * The width when open is `--basekit-search-width`, 16 rem by default. For a
 * shortcut set `v-model:open` to true, the field takes the focus.
 */
defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  placeholder?: string
}>()

const query = defineModel<string>({ default: '' })
const open = defineModel<boolean>('open', { default: false })

const labels = useBaseKitLabels()
const id = useId()
const root = useTemplateRef<HTMLElement>('root')
const input = useTemplateRef<HTMLInputElement>('input')
const button = useTemplateRef<HTMLButtonElement>('button')

// Text that comes from outside, out of the address for example, has to be seen
watch(query, (text) => { if (text) open.value = true }, { immediate: true })
watch(open, async (now) => {
  await nextTick()
  if (now) input.value?.focus()
})

function clear(): void {
  query.value = ''
  input.value?.focus()
}

async function onEscape(event: KeyboardEvent): Promise<void> {
  if (!open.value) return
  // A dialog around it stays open
  event.stopPropagation()
  if (query.value) { query.value = ''; return }
  open.value = false
  await nextTick()
  button.value?.focus()
}

function onFocusout(event: FocusEvent): void {
  if (!query.value && !root.value?.contains(event.relatedTarget as Node | null)) open.value = false
}
</script>

<template>
  <div
    ref="root" class="basekit-search" :class="{ 'basekit-search--open': open }" role="search"
    data-test="search-expand" :data-basekit-motion="motion" :data-open="open" @focusout="onFocusout" @keydown.esc="onEscape"
  >
    <button
      ref="button" type="button" class="basekit-search__button" :aria-label="labels.search" :aria-expanded="open"
      :aria-controls="id" :tabindex="open ? -1 : 0" data-test="search-open" @mousedown.prevent @click="open ? input?.focus() : (open = true)"
    >
      <UIcon name="i-lucide-search" class="size-4" />
    </button>
    <input
      :id="id" ref="input" v-model="query" type="text" inputmode="search" enterkeyhint="search" autocomplete="off"
      class="basekit-search__input" :aria-label="placeholder ?? labels.search" :placeholder="placeholder ?? labels.search"
      :inert="!open" data-test="search-input"
    >
    <button
      v-if="open && query" type="button" class="basekit-search__button" :aria-label="labels.clear"
      data-test="search-clear" @mousedown.prevent @click="clear"
    >
      <UIcon name="i-lucide-x" class="size-4" />
    </button>
  </div>
</template>

<style scoped>
.basekit-search {
  display: inline-flex;
  align-items: center;
  width: 2.25rem;
  max-width: 100%;
  height: 2.25rem;
  overflow: clip;
  border-radius: 9999px;
  background: var(--ui-bg-elevated);
  box-shadow: inset 0 0 0 1px transparent;
  transition: width calc(220ms * var(--basekit-pace)) var(--basekit-ease), background-color calc(160ms * var(--basekit-fade)) linear, box-shadow calc(160ms * var(--basekit-fade)) linear;
}
.basekit-search--open {
  width: var(--basekit-search-width, 16rem);
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 1px var(--ui-border-accented);
  transition-duration: calc(340ms * var(--basekit-pace)), calc(160ms * var(--basekit-fade)), calc(160ms * var(--basekit-fade));
}
.basekit-search:has(:focus-visible) {
  box-shadow: inset 0 0 0 2px var(--basekit-accent);
}
.basekit-search__button {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  color: var(--ui-text-muted);
  outline: none;
}
.basekit-search__button:hover { color: var(--ui-text-highlighted); }
.basekit-search__input {
  flex: 1;
  min-width: 0;
  padding-inline-end: 0.75rem;
  background: none;
  color: var(--ui-text-highlighted);
  font-size: 0.875rem;
  outline: none;
  opacity: 0;
  transition: opacity calc(90ms * var(--basekit-fade)) linear;
}
.basekit-search__input::placeholder { color: var(--ui-text-dimmed); }
.basekit-search--open .basekit-search__input {
  opacity: 1;
  transition: opacity calc(200ms * var(--basekit-fade)) linear calc(100ms * var(--basekit-pace));
}
/* Below 16 px iOS zooms into the page on focus. */
@media (pointer: coarse) {
  .basekit-search__input { font-size: 1rem; }
}
</style>
