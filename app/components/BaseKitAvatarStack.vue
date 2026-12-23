<script lang="ts">
export interface BaseKitAvatarStackItem {
  key: string | number
  name: string
  /** Picture. Without it the initials show. */
  src?: string
}
</script>

<script setup lang="ts">
import { computed } from 'vue'
import type { BaseKitMotion } from '../utils/motion'

/**
 * Who is part of it: faces in a pile that fans out under the pointer.
 *
 *   <BaseKitAvatarStack :items="members.map(m => ({ key: m.id, name: m.name, src: m.photo }))" />
 *
 * The pile says "several", fanned out it says who. The room for that is reserved
 * from the start, so nothing beside it moves or gets covered.
 *
 * Beyond `max` the rest becomes a number. Its names are in the tooltip and
 * readable for screen readers, which get a plain list in any case. On a phone
 * the pile stays a pile: where the names matter there, write them out.
 */
const props = withDefaults(defineProps<{
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
  items: BaseKitAvatarStackItem[]
  max?: number
  /** Accessible name of the list, such as "Members". */
  label?: string
}>(), {
  max: 5,
  label: undefined,
})

const shown = computed(() => props.items.slice(0, props.max))
const rest = computed(() => props.items.slice(props.max))
const count = computed(() => shown.value.length + (rest.value.length ? 1 : 0))
</script>

<template>
  <ul class="basekit-avatars" :aria-label="label" :style="{ '--basekit-avatars': count }" data-test="avatar-stack" :data-basekit-motion="motion">
    <li
      v-for="(item, i) in shown" :key="item.key" class="basekit-avatars__item" :title="item.name"
      :style="{ '--basekit-avatar': i }" data-test="avatar"
    >
      <UAvatar :src="item.src" :alt="item.name" size="md" :ui="{ fallback: 'text-xs' }" />
      <span class="sr-only">{{ item.name }}</span>
    </li>
    <li
      v-if="rest.length" class="basekit-avatars__item" :title="rest.map(r => r.name).join(', ')"
      :style="{ '--basekit-avatar': shown.length }" data-test="avatar-rest"
    >
      <span class="basekit-avatars__rest" aria-hidden="true">+{{ rest.length }}</span>
      <span class="sr-only">{{ rest.map(r => r.name).join(', ') }}</span>
    </li>
  </ul>
</template>

<style scoped>
.basekit-avatars {
  --basekit-avatar-size: 2rem;
  /* From one face to the next: in the pile, and fanned out. */
  --basekit-avatar-near: 1.5rem;
  --basekit-avatar-far: 2.375rem;
  position: relative;
  flex: none;
  width: calc((var(--basekit-avatars) - 1) * var(--basekit-avatar-far) + var(--basekit-avatar-size));
  height: var(--basekit-avatar-size);
}
.basekit-avatars__item {
  position: absolute;
  top: 0;
  left: 0;
  width: var(--basekit-avatar-size);
  height: var(--basekit-avatar-size);
  border-radius: 9999px;
  box-shadow: 0 0 0 2px var(--ui-bg);
  transform: translateX(calc(var(--basekit-avatar) * var(--basekit-avatar-near)));
  transition: transform calc(260ms * var(--basekit-pace)) var(--basekit-ease-move);
}
.basekit-avatars__rest {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  background: var(--ui-bg-accented);
  color: var(--ui-text);
  font-size: 0.75rem;
  font-weight: 500;
}
@media (hover: hover) {
  .basekit-avatars:hover .basekit-avatars__item {
    transform: translateX(calc(var(--basekit-avatar) * var(--basekit-avatar-far)));
    /* The far ones have the longer way and start a touch later. */
    transition-duration: calc(380ms * var(--basekit-pace));
    transition-delay: calc(var(--basekit-avatar) * 15ms * var(--basekit-pace));
  }
}
</style>
