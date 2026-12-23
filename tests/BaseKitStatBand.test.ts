import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitStatBand from '../app/components/BaseKitStatBand.vue'

const UIcon = { props: ['name'], template: '<i :data-icon="name" />' }
// No stub for NuxtLink: registered globally it would hide an unresolved name.

const items = [
  { key: 'todo', label: 'Zu erledigen', value: 4, hint: 'Aufgaben' },
  { key: 'late', label: 'Überfällig', value: 1, tone: 'alert' as const, to: '/aufgaben' },
  { key: 'zero', label: 'Fehler', value: 0, tone: 'alert' as const },
]

function render(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  return mount(BaseKitStatBand, {
    props: { items, ...props },
    slots,
    global: { stubs: { UIcon } },
  })
}

describe('BaseKitStatBand', () => {
  it('renders one entry per item with label, value and hint', () => {
    const wrapper = render()
    expect(wrapper.findAll('[data-test="stat-band-item"]')).toHaveLength(3)
    expect(wrapper.text()).toContain('Zu erledigen')
    expect(wrapper.text()).toContain('Aufgaben')
  })

  it('makes an entry with a target a link', () => {
    const links = render().findAll('a')
    expect(links).toHaveLength(1)
    expect(links[0].attributes('href')).toBe('/aufgaben')
  })

  it('flags an alert above zero with an icon, not with colour alone', () => {
    const late = render().findAll('[data-test="stat-band-item"]')[1]
    expect(late.find('[data-icon="i-lucide-alert-triangle"]').exists()).toBe(true)
    expect(late.find('.text-error').exists()).toBe(true)
  })

  it('leaves a zero alone even with an alert tone', () => {
    const zero = render().findAll('[data-test="stat-band-item"]')[2]
    expect(zero.find('[data-icon="i-lucide-alert-triangle"]').exists()).toBe(false)
    expect(zero.find('.text-error').exists()).toBe(false)
  })

  it('shows a given display text instead of the number', () => {
    const wrapper = render({ items: [{ key: 'size', label: 'Speicher', value: 1200, display: '1,2 GB' }] })
    expect(wrapper.text()).toContain('1,2 GB')
  })

  it('names the group for screen readers when given a label', () => {
    expect(render({ label: 'Kennzahlen' }).attributes('aria-label')).toBe('Kennzahlen')
    expect(render().attributes('aria-label')).toBeUndefined()
  })

  it('lets the item slot replace an entry', () => {
    const wrapper = render({}, { item: ({ item }: { item: { label: string } }) => `Fakt: ${item.label}` })
    expect(wrapper.text()).toContain('Fakt: Überfällig')
    expect(wrapper.find('[data-slot="value"]').exists()).toBe(false)
  })
})
