import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitExpandCard from '../app/components/BaseKitExpandCard.vue'

const UModal = { props: ['open', 'title'], template: '<div v-if="open" role="dialog" :aria-label="title"><slot name="content" /></div>' }
const UButton = { template: '<button><slot /></button>' }

afterEach(() => { vi.unstubAllGlobals() })

describe('BaseKitExpandCard', () => {
  it('opens from the card, names the dialog and closes again', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const w = mount(BaseKitExpandCard, {
      props: { title: 'Project brief' },
      slots: { card: '<p class="small">Brief</p>', default: '<p class="large">All of it</p>' },
      global: { stubs: { UModal, UButton } },
    })
    expect(w.find('.large').exists()).toBe(false)
    const opener = w.get('[data-test="expand-open"]')
    expect(opener.attributes('aria-label')).toBe('Project brief')

    await opener.trigger('click')
    expect(w.get('[role="dialog"]').attributes('aria-label')).toBe('Project brief')
    expect(w.find('.large').exists()).toBe(true)
    expect(w.get('[data-test="expand-card"]').classes()).toContain('basekit-expand-card--away')

    await w.get('[data-test="expand-close"]').trigger('click')
    expect(w.find('.large').exists()).toBe(false)
    expect(w.get('[data-test="expand-card"]').classes()).not.toContain('basekit-expand-card--away')
    expect(w.emitted('update:open')).toEqual([[true], [false]])
  })
})
