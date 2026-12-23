import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitIconSwap from '../app/components/BaseKitIconSwap.vue'

const UIcon = { props: ['name'], template: '<i :data-icon="name" />' }

describe('BaseKitIconSwap', () => {
  it('shows the icon and hides it from screen readers', () => {
    const w = mount(BaseKitIconSwap, { props: { name: 'i-lucide-copy' }, global: { stubs: { UIcon } } })
    expect(w.get('[data-icon]').attributes('data-icon')).toBe('i-lucide-copy')
    expect(w.attributes('aria-hidden')).toBe('true')
  })

  it('keeps both icons in place while one turns into the other', async () => {
    const w = mount(BaseKitIconSwap, {
      props: { name: 'i-lucide-copy' },
      global: { stubs: { UIcon, Transition: false } },
    })
    await w.setProps({ name: 'i-lucide-check' })
    expect(w.findAll('[data-icon]').map(i => i.attributes('data-icon')).sort())
      .toEqual(['i-lucide-check', 'i-lucide-copy'])
  })
})
