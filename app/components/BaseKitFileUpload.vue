<script setup lang="ts">
import { computed, ref } from 'vue'
import { useBaseKitLabels } from '../composables/useBaseKit'
import type { BaseKitMotion } from '../utils/motion'

/**
 * File selection by click or drag and drop. Hands the chosen files up through
 * `select` and does NOT upload them itself — that stays with the caller, who
 * knows whether this is an image or a video.
 *
 * The caller hands the way of the upload back in through `progress`, from 0 to
 * 100. As long as it is set, a bar runs in the same place and no further file
 * is taken; `undefined` opens the zone again.
 *
 *   <BaseKitFileUpload :progress="percent" @select="files => upload(files[0])" />
 */
const props = withDefaults(defineProps<{
  accept?: string
  multiple?: boolean
  label?: string
  disabled?: boolean
  /** Percentage of a running upload. */
  progress?: number
  /** How much moves, see `utils/motion.ts`. Inherited by default. */
  motion?: BaseKitMotion
}>(), {
  accept: '*/*',
  multiple: false,
  disabled: false,
  progress: undefined,
})

const emit = defineEmits<{ select: [files: File[]] }>()

const labels = useBaseKitLabels()
const input = ref<HTMLInputElement | null>(null)
const dragging = ref(false)
const running = computed(() => props.progress !== undefined)
const percent = computed(() => Math.round(Math.min(100, Math.max(0, props.progress ?? 0))))
const blocked = computed(() => props.disabled || running.value)

/** Moving on to the icon or the text inside is not leaving. */
function onLeave(event: DragEvent): void {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) dragging.value = false
}

function pick(): void {
  if (!blocked.value) input.value?.click()
}

function onChange(event: Event): void {
  const files = Array.from((event.target as HTMLInputElement).files ?? [])
  if (files.length) emit('select', files)
  // Reset, so the same file can be picked again.
  if (input.value) input.value.value = ''
}

function onDrop(event: DragEvent): void {
  dragging.value = false
  if (blocked.value) return
  const files = Array.from(event.dataTransfer?.files ?? [])
  if (files.length) emit('select', props.multiple ? files : files.slice(0, 1))
}
</script>

<template>
  <div
    class="basekit-upload"
    :class="{ 'basekit-upload--drag': dragging, 'basekit-upload--disabled': disabled, 'basekit-upload--running': running }"
    role="button"
    :tabindex="disabled ? -1 : 0"
    :aria-disabled="blocked || undefined"
    :data-basekit-motion="motion"
    data-test="file-upload"
    @click="pick"
    @keydown.enter.prevent="pick"
    @keydown.space.prevent="pick"
    @dragover.prevent="dragging = !blocked"
    @dragleave.prevent="onLeave"
    @drop.prevent="onDrop"
  >
    <input
      ref="input"
      type="file"
      class="basekit-upload__input"
      :accept="accept"
      :multiple="multiple"
      :disabled="blocked"
      @change="onChange"
    >
    <UIcon name="i-lucide-upload-cloud" class="basekit-upload__icon" />
    <span class="basekit-upload__label">{{ running ? `${percent} %` : label ?? labels.upload }}</span>
    <span
      v-if="running" class="basekit-upload__track" role="progressbar" :aria-label="label ?? labels.upload"
      aria-valuemin="0" aria-valuemax="100" :aria-valuenow="percent" data-test="upload-progress"
    >
      <span :style="{ transform: `scaleX(${percent / 100})` }" />
    </span>
  </div>
</template>

<style scoped>
.basekit-upload {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 6px; min-height: 110px; padding: 16px; cursor: pointer; text-align: center;
  border: 1px dashed var(--basekit-border-strong, #d6dbe4); border-radius: 12px;
  color: var(--basekit-text-muted, #667085); background: var(--basekit-surface, #fff);
  transition: border-color calc(120ms * var(--basekit-fade)), background calc(120ms * var(--basekit-fade));
}
.basekit-upload:hover, .basekit-upload--drag { border-color: var(--basekit-accent, #2563eb); background: var(--basekit-surface-muted, #f7f9fc); }
.basekit-upload--disabled { opacity: .5; cursor: not-allowed; }
.basekit-upload--running { cursor: default; }
.basekit-upload__input { display: none; }
.basekit-upload__icon { font-size: 1.5rem; transition: transform calc(260ms * var(--basekit-pace)) var(--basekit-ease-move), color calc(120ms * var(--basekit-fade)); }
.basekit-upload--drag .basekit-upload__icon { color: var(--basekit-accent, #2563eb); transform: translateY(calc(-4px * var(--basekit-travel))); }
.basekit-upload__label { font-size: 0.8125rem; font-weight: 500; font-variant-numeric: tabular-nums; }
.basekit-upload__track { width: 100%; max-width: 12rem; height: 4px; overflow: clip; border-radius: 4px; background: var(--ui-bg-accented); }
.basekit-upload__track > span { display: block; height: 100%; border-radius: inherit; background: var(--basekit-accent, #2563eb); transform-origin: left; transition: transform calc(260ms * var(--basekit-pace)) ease-out; }

/* Dark mode: override the drop zone's light fallbacks. */
:where(.dark) .basekit-upload { border-color: #1f2937; background: #0f172a; color: #9ca3af; }
:where(.dark) .basekit-upload:hover, :where(.dark) .basekit-upload--drag { border-color: var(--basekit-accent, #2563eb); background: #1f2937; }
</style>
