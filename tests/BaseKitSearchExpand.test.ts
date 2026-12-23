import { describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import BaseKitSearchExpand from '../app/components/BaseKitSearchExpand.vue'

const setup = (props: Record<string, unknown> = {}) => {
  const w = mount(BaseKitSearchExpand, { props, global: { stubs: { UIcon: true } }, attachTo: document.body })
  return { w, input: w.get('[data-test="search-input"]'), isOpen: () => w.attributes('data-open') === 'true' }
}

describe('BaseKitSearchExpand', () => {
  it('opens and takes the focus', async () => {
    const { w, input, isOpen } = setup()
    expect(isOpen()).toBe(false)
    await w.get('[data-test="search-open"]').trigger('click')
    await flushPromises()
    expect(isOpen()).toBe(true)
    expect(document.activeElement).toBe(input.element)
  })

  it('closes when left empty, stays open with text', async () => {
    const { input, isOpen } = setup({ open: true })
    await input.setValue('hours')
    await input.trigger('focusout')
    expect(isOpen()).toBe(true)
    await input.setValue('')
    await input.trigger('focusout')
    expect(isOpen()).toBe(false)
  })

  it('clears on the first Escape and closes on the second', async () => {
    const { w, input, isOpen } = setup({ modelValue: 'hours' })
    expect(isOpen()).toBe(true)
    await input.trigger('keydown', { key: 'Escape' })
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual([''])
    expect(isOpen()).toBe(true)
    await input.trigger('keydown', { key: 'Escape' })
    expect(isOpen()).toBe(false)
  })
})
