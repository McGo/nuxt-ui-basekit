import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitSortable from '../app/components/BaseKitSortable.vue'
import BaseKitOptionList, { type BaseKitOption } from '../app/components/BaseKitOptionList.vue'

const UInput = {
  props: ['modelValue', 'disabled', 'placeholder'],
  emits: ['update:modelValue'],
  template: '<input :value="modelValue" :disabled="disabled" @input="$emit(\'update:modelValue\', $event.target.value)">',
}
const UButton = {
  props: ['disabled'],
  emits: ['click'],
  template: '<button :disabled="disabled" @click="$emit(\'click\')"><slot /></button>',
}

function setup(modelValue: BaseKitOption[], props: Record<string, unknown> = {}) {
  return mount(BaseKitOptionList, { props: { modelValue, ...props }, global: { components: { BaseKitSortable }, stubs: { UInput, UButton, UIcon: true } } })
}

function last(w: ReturnType<typeof setup>): BaseKitOption[] {
  return w.emitted('update:modelValue')!.at(-1)![0] as BaseKitOption[]
}

describe('BaseKitOptionList', () => {
  it('fills the key from the label while it is empty', async () => {
    const w = setup([{ value: '', label: '' }])
    await w.get('[data-test="option-label"]').setValue('Passives Mitglied')
    expect(last(w)).toEqual([{ value: 'passives_mitglied', label: 'Passives Mitglied' }])
  })

  it('keeps following while the key is still the slug of the label', async () => {
    const w = setup([{ value: 'aktiv', label: 'Aktiv' }])
    await w.get('[data-test="option-label"]').setValue('Aktiv dabei')
    expect(last(w)[0]!.value).toBe('aktiv_dabei')
  })

  it('leaves a typed key alone', async () => {
    const w = setup([{ value: 'eigen', label: 'Aktiv' }])
    await w.get('[data-test="option-label"]').setValue('Aktiv dabei')
    expect(last(w)[0]).toEqual({ value: 'eigen', label: 'Aktiv dabei' })
  })

  it('locks stored keys: not editable, not following the label', async () => {
    const w = setup([{ value: 'aktiv', label: 'Aktiv' }], { lockedValues: ['aktiv'] })
    expect(w.get('[data-test="option-value"]').attributes('disabled')).toBeDefined()
    await w.get('[data-test="option-label"]').setValue('Aktives Mitglied')
    expect(last(w)[0]).toEqual({ value: 'aktiv', label: 'Aktives Mitglied' })
  })

  it('adds, moves and removes rows', async () => {
    const w = setup([{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }])
    await w.findAll('[data-test="sortable-grip"]')[0]!.trigger('keydown', { key: 'ArrowDown' })
    expect(last(w).map(o => o.value)).toEqual(['b', 'a'])

    await w.findAll('[data-test="option-remove"]')[1]!.trigger('click')
    expect(last(w).map(o => o.value)).toEqual(['a'])

    await w.get('[data-test="option-add"]').trigger('click')
    expect(last(w)).toEqual([{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }, { value: '', label: '' }])
  })

  it('keeps a row together with its field when the order changes', async () => {
    const w = setup([{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }])
    const field = w.findAll('[data-test="option-label"]')[0]!.element
    await w.findAll('[data-test="sortable-grip"]')[0]!.trigger('keydown', { key: 'ArrowDown' })
    await w.setProps({ modelValue: last(w) })
    expect(w.findAll('[data-test="option-label"]')[1]!.element).toBe(field)
  })

  it('says when the list is empty', () => {
    expect(setup([]).get('[data-test="option-list-empty"]').text()).toBe('No options yet.')
  })

  it('shows an error below the list', () => {
    expect(setup([], { error: 'Too few' }).get('[data-test="option-list-error"]').text()).toBe('Too few')
  })
})
