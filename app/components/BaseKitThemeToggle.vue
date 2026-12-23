<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { useBaseKitLabels } from '../composables/useBaseKit'
import { inkWipe } from '../utils/ink-wipe'
import type { BaseKitMotion } from '../utils/motion'

/**
 * Switches between light and dark, and the new theme spreads out from the
 * button like ink.
 *
 *   const mode = useColorMode()
 *   const dark = computed({
 *     get: () => mode.value === 'dark',
 *     set: (on) => { mode.preference = on ? 'dark' : 'light' },
 *   })
 *
 *   <ClientOnly><BaseKitThemeToggle v-model:dark="dark" /></ClientOnly>
 *
 * It does not reach for `useColorMode()` itself, because an application may
 * have switched that module off. `ClientOnly`, because the server does not
 * know which theme the browser is going to pick.
 *
 * For a switch somewhere else, such as a menu entry, there is the function
 * behind it: `inkWipe(change, element)` from `nuxt-ui-basekit/app/utils/ink-wipe`.
 *
 * Further attributes (`size`, `variant`, …) reach the `UButton`.
 */
defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
}>()

const dark = defineModel<boolean>('dark', { default: false })

const labels = useBaseKitLabels()
const name = computed(() => dark.value ? labels.value.themeLight : labels.value.themeDark)
const anchor = useTemplateRef<HTMLElement>('anchor')

function toggle(): void {
  const next = !dark.value
  void inkWipe(() => { dark.value = next }, anchor.value)
}
</script>

<template>
  <UButton color="neutral" variant="ghost" :aria-label="name" :title="name" data-test="theme-toggle" :data-basekit-motion="motion" @click="toggle">
    <span ref="anchor" class="inline-flex">
      <BaseKitIconSwap :name="dark ? 'i-lucide-moon' : 'i-lucide-sun'" />
    </span>
  </UButton>
</template>
