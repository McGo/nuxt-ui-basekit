<script setup lang="ts">
import { ref, watch } from 'vue'

/**
 * A tick that draws itself once something is finished.
 *
 *   <BaseKitDoneMark :done="!!task.closed_at" />
 *
 * The ring closes, then the tick follows. It plays when `done` turns true
 * while somebody is looking, which is the moment worth marking. Rendered done
 * from the start it simply is done.
 *
 * It is a sign, not a control. For something to tap, `BaseKitCheckButton`.
 */
const props = withDefaults(defineProps<{ done?: boolean }>(), { done: false })

const play = ref(false)
watch(() => props.done, (done) => { play.value = done })
</script>

<template>
  <svg v-if="done" class="basekit-done" :class="{ 'basekit-done--play': play }" viewBox="0 0 20 20" fill="none" aria-hidden="true" data-test="done-mark">
    <circle cx="10" cy="10" r="8.5" pathLength="1" transform="rotate(-90 10 10)" />
    <path d="M6.2 10.4l2.6 2.5 5-5.4" pathLength="1" />
  </svg>
</template>

<style scoped>
.basekit-done {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  stroke: var(--basekit-state-ok);
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.basekit-done--play > * {
  stroke-dasharray: 1;
  animation: basekit-done 460ms var(--basekit-ease) backwards;
}
.basekit-done--play > path {
  animation-delay: 260ms;
  animation-duration: 280ms;
}
@keyframes basekit-done {
  from { stroke-dashoffset: 1; opacity: 0; }
  10% { opacity: 1; }
  to { stroke-dashoffset: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .basekit-done--play > * { animation: none; }
}
</style>
