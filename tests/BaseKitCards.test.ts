import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitCard from '../app/components/BaseKitCard.vue'
import BaseKitRecordCard from '../app/components/BaseKitRecordCard.vue'
import BaseKitFoldCard from '../app/components/BaseKitFoldCard.vue'

const global = { stubs: { UIcon: true } }

describe('BaseKitCard', () => {
  it('links the title, not the whole card, so that actions stay their own', () => {
    const w = mount(BaseKitCard, { props: { title: 'Imprint', to: '/p/1' }, slots: { actions: '<button class="more" />', default: 'Body' }, global })
    expect(w.element.tagName).toBe('SECTION')
    expect(w.get('a').text()).toBe('Imprint')
    expect(w.get('a').attributes('href')).toBe('/p/1')
    expect(w.get('a').find('.more').exists()).toBe(false)
  })

  it('moves only when it leads somewhere', () => {
    expect(mount(BaseKitCard, { props: { title: 'A' }, global }).classes()).not.toContain('basekit-card--active')
    expect(mount(BaseKitCard, { props: { title: 'A', to: '/' }, global }).classes()).toContain('basekit-card--active')
  })

  it('emits select when clickable', async () => {
    const w = mount(BaseKitCard, { props: { title: 'A', clickable: true }, global })
    await w.get('button').trigger('click')
    expect(w.emitted('select')).toHaveLength(1)
  })

  it('leaves the header out when there is nothing in it', () => {
    expect(mount(BaseKitCard, { slots: { default: 'Body' }, global }).find('header').exists()).toBe(false)
  })
})

describe('BaseKitRecordCard', () => {
  it('shows progress only when there is one, zero included', () => {
    const bar = (progress?: number) => mount(BaseKitRecordCard, { props: { title: 'A', progress }, global }).find('[data-test="record-progress"]')
    expect(bar().exists()).toBe(false)
    expect(bar(0).attributes('aria-valuenow')).toBe('0')
    expect(bar(140).get('span').attributes('style')).toContain('scaleX(1)')
  })

  it('carries number and status', () => {
    const w = mount(BaseKitRecordCard, { props: { title: 'A', id: 'ACME-12', status: 'Doing', live: true }, global })
    expect(w.text()).toContain('ACME-12')
    expect(w.get('[data-test="record-status"]').text()).toBe('Doing')
    expect(w.find('.basekit-record__dot--live').exists()).toBe(true)
  })
})

describe('BaseKitFoldCard', () => {
  it('keeps its content mounted but inert while folded', async () => {
    const w = mount(BaseKitFoldCard, { props: { title: 'Rights', summary: '12 of 40' }, slots: { default: '<input class="in">' }, global })
    const toggle = w.get('[data-test="fold-toggle"]')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect((w.get('.in').element.parentElement as HTMLElement).inert).toBe(true)
    await toggle.trigger('click')
    expect(w.emitted('update:open')).toEqual([[true]])
    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect((w.get('.in').element.parentElement as HTMLElement).inert).toBe(false)
  })
})
