import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitReveal from '../app/components/BaseKitReveal.vue'

const delay = (index: number) => mount(BaseKitReveal, { props: { index } }).attributes('style')

describe('BaseKitReveal', () => {
  it('renders the requested element with its content', () => {
    const w = mount(BaseKitReveal, { props: { as: 'section' }, slots: { default: 'x' } })
    expect(w.element.tagName).toBe('SECTION')
    expect(w.text()).toBe('x')
  })

  it('staggers by place and stops adding up after the eighth', () => {
    expect(delay(1)).toContain('* 1)')
    expect(delay(50)).toBe(delay(7))
  })
})
