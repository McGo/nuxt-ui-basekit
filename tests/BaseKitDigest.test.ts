import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitDigest from '../app/components/BaseKitDigest.vue'

const render = (props: Record<string, unknown> = {}) =>
  mount(BaseKitDigest, { props: { label: 'Status', ...props }, global: { stubs: { UIcon: true } } })

describe('BaseKitDigest', () => {
  it('names the source of the text', () => {
    expect(render({ text: 'Done.', source: 'Written by AI' }).get('[data-test="digest-source"]').text()).toBe('Written by AI')
  })

  it('keeps the current text readable while a newer one is written', () => {
    const w = render({ text: 'Done.', source: 'Written by AI', pending: true })
    expect(w.get('[data-test="digest-text"]').text()).toBe('Done.')
    expect(w.get('[data-test="digest-source"]').text()).toBe('Updating…')
    expect(w.attributes('aria-busy')).toBe('true')
  })

  it('escapes the text, whoever wrote it', () => {
    const w = render({ text: '<img src=x>' })
    expect(w.find('img').exists()).toBe(false)
    expect(w.text()).toContain('<img src=x>')
  })

  it('says so when there is nothing yet', () => {
    expect(render().find('[data-test="digest-empty"]').exists()).toBe(true)
  })
})
