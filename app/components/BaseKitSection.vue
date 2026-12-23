<script setup lang="ts">
/**
 * A section of a page: heading, an optional link beside it, the content below.
 *
 *  Latest news                                    All news
 *  Short description (optional)
 *
 *  [ content ]
 *
 * No surface and no border. Sections part by heading and white space; a page
 * where every section is a card is a page of boxes, and the one block that
 * really stands apart (the next task, a form) has nothing left to stand out
 * with.
 *
 * `BaseKitFormSection` is the same idea inside a form, with the type ladder of
 * fields. This one is for a page: start page, side column, detail view.
 *
 * `id` labels the section for screen readers through its heading. `link`
 * puts a quiet link to the right of the heading ("All news"); the slot
 * `action` replaces it with anything else. `dense` tightens the spacing for a
 * side column.
 */
import { NuxtLink } from '#components'

const props = withDefaults(defineProps<{
  title: string
  id: string
  description?: string
  link?: { label: string, to?: string, onClick?: () => void }
  dense?: boolean
  as?: 'h2' | 'h3'
}>(), {
  description: undefined,
  link: undefined,
  dense: false,
  as: 'h2',
})
</script>

<template>
  <section :aria-labelledby="props.id" class="basekit-section" data-test="section">
    <div class="flex items-baseline justify-between gap-3">
      <component :is="props.as" :id="props.id" class="m-0 text-base font-semibold text-highlighted" data-slot="title">
        {{ props.title }}
      </component>
      <slot name="action">
        <template v-if="props.link">
          <NuxtLink
            v-if="props.link.to"
            :to="props.link.to"
            class="shrink-0 text-sm font-medium text-primary hover:underline"
            data-slot="link"
          >{{ props.link.label }}</NuxtLink>
          <button
            v-else
            type="button"
            class="shrink-0 text-sm font-medium text-primary hover:underline"
            data-slot="link"
            @click="props.link.onClick?.()"
          >{{ props.link.label }}</button>
        </template>
      </slot>
    </div>

    <p v-if="$slots.description || props.description" class="mt-0.5 text-sm text-muted" data-slot="description">
      <slot name="description">{{ props.description }}</slot>
    </p>

    <div :class="props.dense ? 'mt-2' : 'mt-3'">
      <slot />
    </div>
  </section>
</template>
