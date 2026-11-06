<script setup lang="ts">
import { useBaseKitLabels } from '../composables/useBaseKit'

/**
 * A list of choices, each with a stored key and a shown label.
 *
 * The key is what gets saved; the label is what people read and may change
 * at any time without touching stored data. While a row's key is still
 * empty, typing the label fills it with a slug of the label — most people
 * never want to think about keys. Once someone edits the key by hand, or the
 * key is listed in `lockedValues` (already saved), it stays as it is.
 *
 *   <BaseKitOptionList v-model="options" :locked-values="savedKeys" />
 *
 * `v-model` is `Array<{ value: string, label: string }>`. Reordering is by
 * buttons, not dragging — the list is short and buttons work on touch and
 * with a keyboard.
 */
export interface BaseKitOption {
  value: string
  label: string
}

const props = withDefaults(defineProps<{
  modelValue: BaseKitOption[]
  /** Keys that are already stored somewhere: shown, but not editable. */
  lockedValues?: string[]
  disabled?: boolean
  error?: string
}>(), {
  lockedValues: () => [],
  disabled: false,
  error: undefined,
})

const emit = defineEmits<{ 'update:modelValue': [value: BaseKitOption[]] }>()

const labels = useBaseKitLabels()

function slug(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64)
}

function isLocked(option: BaseKitOption): boolean {
  return props.lockedValues.includes(option.value)
}

function emitRows(rows: BaseKitOption[]): void {
  emit('update:modelValue', rows)
}

function setLabel(index: number, label: string): void {
  const rows = props.modelValue.map(o => ({ ...o }))
  const current = props.modelValue[index]!
  // The key follows the label while it is empty or still the slug of the old
  // label. A key someone typed differs from that slug and stays put.
  const follows = !isLocked(current) && (current.value === '' || current.value === slug(current.label))
  rows[index] = { value: follows ? slug(label) : current.value, label }
  emitRows(rows)
}

function setValue(index: number, value: string): void {
  const rows = props.modelValue.map(o => ({ ...o }))
  rows[index] = { ...rows[index]!, value }
  emitRows(rows)
}

function add(): void {
  emitRows([...props.modelValue.map(o => ({ ...o })), { value: '', label: '' }])
}

function remove(index: number): void {
  emitRows(props.modelValue.filter((_, i) => i !== index))
}

function move(index: number, delta: -1 | 1): void {
  const target = index + delta
  if (target < 0 || target >= props.modelValue.length) return
  const rows = props.modelValue.map(o => ({ ...o }))
  const [row] = rows.splice(index, 1)
  rows.splice(target, 0, row!)
  emitRows(rows)
}
</script>

<template>
  <div class="basekit-option-list space-y-2" data-test="option-list">
    <p v-if="!modelValue.length" class="text-sm text-muted" data-test="option-list-empty">
      {{ labels.optionList.empty }}
    </p>

    <div
      v-for="(option, index) in modelValue"
      :key="index"
      class="flex items-center gap-2"
      data-test="option-row"
    >
      <UInput
        :model-value="option.label"
        :placeholder="labels.optionList.label"
        :aria-label="labels.optionList.label"
        :disabled="disabled"
        class="min-w-0 flex-1"
        data-test="option-label"
        @update:model-value="setLabel(index, String($event ?? ''))"
      />
      <UInput
        :model-value="option.value"
        :placeholder="labels.optionList.value"
        :aria-label="labels.optionList.value"
        :disabled="disabled || isLocked(option)"
        class="w-40 font-mono"
        data-test="option-value"
        @update:model-value="setValue(index, String($event ?? ''))"
      />
      <UButton
        icon="i-lucide-arrow-up"
        color="neutral"
        variant="ghost"
        size="xs"
        :disabled="disabled || index === 0"
        :aria-label="labels.optionList.moveUp"
        data-test="option-up"
        @click="move(index, -1)"
      />
      <UButton
        icon="i-lucide-arrow-down"
        color="neutral"
        variant="ghost"
        size="xs"
        :disabled="disabled || index === modelValue.length - 1"
        :aria-label="labels.optionList.moveDown"
        data-test="option-down"
        @click="move(index, 1)"
      />
      <UButton
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        size="xs"
        :disabled="disabled"
        :aria-label="labels.optionList.remove"
        data-test="option-remove"
        @click="remove(index)"
      />
    </div>

    <p v-if="error" class="text-sm text-error" data-test="option-list-error">
      {{ error }}
    </p>

    <UButton
      icon="i-lucide-plus"
      color="neutral"
      variant="soft"
      size="sm"
      :disabled="disabled"
      data-test="option-add"
      @click="add"
    >
      {{ labels.optionList.add }}
    </UButton>
  </div>
</template>
