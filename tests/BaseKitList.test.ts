import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import BaseKitList from '../app/components/BaseKitList.vue'
import BaseKitListItem from '../app/components/BaseKitListItem.vue'

const UIcon = { props: ['name'], template: '<i :data-icon="name" />' }
// No stub for NuxtLink: registered globally it would hide an unresolved name.

function item(props: Record<string, unknown> = {}, slots: Record<string, () => unknown> = {}) {
  return mount(BaseKitListItem, {
    props: { title: 'Zählerstand melden', ...props },
    slots,
    global: { stubs: { UIcon } },
  })
}

describe('BaseKitList', () => {
  it('renders its rows as a list', () => {
    const wrapper = mount(BaseKitList, {
      slots: { default: () => [h(BaseKitListItem, { title: 'Eins' }), h(BaseKitListItem, { title: 'Zwei' })] },
      global: { stubs: { UIcon } },
    })
    expect(wrapper.find('ul[role="list"]').exists()).toBe(true)
    expect(wrapper.findAll('li')).toHaveLength(2)
  })

  it('is a surface unless asked to be plain', () => {
    expect(mount(BaseKitList).attributes('data-variant')).toBe('surface')
    expect(mount(BaseKitList, { props: { variant: 'plain' } }).attributes('data-variant')).toBe('plain')
  })

  it('marks bleed only when asked', () => {
    expect(mount(BaseKitList).attributes('data-bleed')).toBeUndefined()
    expect(mount(BaseKitList, { props: { bleed: true } }).attributes('data-bleed')).toBeDefined()
  })
})

describe('BaseKitListItem', () => {
  it('renders title and meta', () => {
    const wrapper = item({ meta: 'fällig in 2 Tagen' })
    expect(wrapper.text()).toContain('Zählerstand melden')
    expect(wrapper.text()).toContain('fällig in 2 Tagen')
  })

  it('makes the whole row the link, with a chevron', () => {
    const wrapper = item({ to: '/aufgaben/3' })
    expect(wrapper.find('a').attributes('href')).toBe('/aufgaben/3')
    expect(wrapper.find('a').text()).toContain('Zählerstand melden')
    expect(wrapper.find('[data-icon="i-lucide-chevron-right"]').exists()).toBe(true)
  })

  it('stays a plain row without a target', () => {
    const wrapper = item()
    expect(wrapper.find('a').exists()).toBe(false)
    expect(wrapper.find('[data-icon="i-lucide-chevron-right"]').exists()).toBe(false)
  })

  it('sets the title element from as', () => {
    expect(item({ as: 'h2' }).find('h2').text()).toBe('Zählerstand melden')
    expect(item().find('h2').exists()).toBe(false)
  })

  it('carries the tone as data, for the edge bar', () => {
    expect(item({ tone: 'error' }).find('li').attributes('data-tone')).toBe('error')
    expect(item().find('li').attributes('data-tone')).toBe('neutral')
  })

  it('lets the meta slot replace the meta prop', () => {
    const wrapper = item({ meta: 'alt' }, { meta: () => 'neu' })
    expect(wrapper.find('[data-slot="meta"]').text()).toBe('neu')
  })

  it('renders leading, overline and trailing slots', () => {
    const wrapper = item({}, { leading: () => 'L', overline: () => 'O', trailing: () => 'T' })
    expect(wrapper.find('[data-slot="leading"]').text()).toBe('L')
    expect(wrapper.find('[data-slot="overline"]').text()).toBe('O')
    expect(wrapper.find('[data-slot="trailing"]').text()).toBe('T')
  })
})
