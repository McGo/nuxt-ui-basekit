import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import BaseKitNextStep from '../app/components/BaseKitNextStep.vue'

vi.mock('#components', () => ({
  NuxtLink: defineComponent({ props: { to: String }, setup: (p, { slots }) => () => h('a', { href: p.to }, slots.default?.()) }),
}))

const UButton = { emits: ['click'], template: '<button @click="$emit(\'click\')"><slot /></button>' }
const render = (props: Record<string, unknown> = {}, slots = {}) =>
  mount(BaseKitNextStep, { props: { title: 'In progress', ...props }, slots, global: { stubs: { UButton, UIcon: true, TransitionGroup: false } } })

describe('BaseKitNextStep', () => {
  it('shrinks to its one line when nothing is open', () => {
    const w = render({ description: 'Your turn.' })
    expect(w.text()).toContain('Your turn.')
    expect(w.find('ul').exists()).toBe(false)
  })

  it('links a point that leads somewhere, and only that one', () => {
    const w = render({ points: [{ key: 'a', label: 'Blocked', tone: 'warn', to: '/t/1' }, { key: 'b', label: 'Missing' }] })
    const [a, b] = w.findAll('[data-test="next-step-point"]')
    expect(a!.get('a').attributes('href')).toBe('/t/1')
    expect(a!.attributes('data-tone')).toBe('warn')
    expect(b!.find('a').exists()).toBe(false)
    expect(b!.attributes('data-tone')).toBe('todo')
  })

  it('answers with the key of the point', async () => {
    const w = render({ points: [{ key: 'estimate', label: 'Missing', action: 'Add' }] })
    await w.get('[data-test="next-step-select"]').trigger('click')
    expect(w.emitted('select')).toEqual([['estimate']])
  })

  it('leaves the corner empty without actions', () => {
    expect(render({}, { actions: '<b class="go" />' }).find('.go').exists()).toBe(true)
    expect(render().find('.go').exists()).toBe(false)
  })

  it('takes a control as description and a field below', () => {
    const w = render({}, { description: '<i class="who" />', default: '<textarea />' })
    expect(w.get('[data-test="next-step-description"]').find('.who').exists()).toBe(true)
    expect(w.find('textarea').exists()).toBe(true)
  })
})
