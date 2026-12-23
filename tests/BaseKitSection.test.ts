import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitSection from '../app/components/BaseKitSection.vue'

function render(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  return mount(BaseKitSection, {
    props: { title: 'Aktuelles', id: 'aktuelles', ...props },
    slots: { default: 'Inhalt', ...slots },
  })
}

describe('BaseKitSection', () => {
  it('labels the section through its heading', () => {
    const wrapper = render()
    expect(wrapper.find('section').attributes('aria-labelledby')).toBe('aktuelles')
    expect(wrapper.find('h2#aktuelles').text()).toBe('Aktuelles')
    expect(wrapper.text()).toContain('Inhalt')
  })

  it('takes another heading level', () => {
    expect(render({ as: 'h3' }).find('h3#aktuelles').exists()).toBe(true)
  })

  it('renders a link beside the heading', () => {
    const link = render({ link: { label: 'Alle News', to: '/news' } }).find('[data-slot="link"]')
    expect(link.element.tagName).toBe('A')
    expect(link.attributes('href')).toBe('/news')
  })

  it('renders a button when the link has no target', async () => {
    const onClick = vi.fn()
    const link = render({ link: { label: 'Mehr', onClick } }).find('[data-slot="link"]')
    expect(link.element.tagName).toBe('BUTTON')
    await link.trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('lets the action slot replace the link', () => {
    const wrapper = render({ link: { label: 'Alle News', to: '/news' } }, { action: '<button>Filter</button>' })
    expect(wrapper.find('[data-slot="link"]').exists()).toBe(false)
    expect(wrapper.text()).toContain('Filter')
  })

  it('renders the description only when given', () => {
    expect(render().find('[data-slot="description"]').exists()).toBe(false)
    expect(render({ description: 'Seit deinem letzten Besuch' }).find('[data-slot="description"]').text()).toBe('Seit deinem letzten Besuch')
  })
})
