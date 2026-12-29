import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { useRoute } from '#imports'
import BaseKitTabRow from '../app/components/BaseKitTabRow.vue'
import { fitTabs, matchPath } from '../app/utils/tab-row'

describe('fitTabs', () => {
  const base = { widths: [100, 100, 100, 100], gap: 10, more: 60, arrow: 20, active: 0 }

  it('keeps everything as long as it fits, to the pixel', () => {
    expect(fitTabs({ ...base, available: 430 })).toBe(4)
    expect(fitTabs({ ...base, available: 429 })).toBe(3)
  })

  it('leaves room for the menu button', () => {
    // 3 tabs 320 + gap 10 + button 60
    expect(fitTabs({ ...base, available: 390 })).toBe(3)
    expect(fitTabs({ ...base, available: 389 })).toBe(2)
  })

  it('counts the name of the active tab when that one is in the menu', () => {
    // The button needs 120 now instead of 60
    expect(fitTabs({ ...base, active: 3, available: 429 })).toBe(2)
  })

  it('leaves only the button when nothing else fits', () => {
    expect(fitTabs({ ...base, available: 150 })).toBe(0)
  })

  it('decides nothing without a width', () => {
    expect(fitTabs({ ...base, available: 0 })).toBe(4)
  })
})

describe('matchPath', () => {
  const entries = [{ to: '/gpu' }, { to: '/gpu/systems' }, { to: undefined }]

  it('prefers the longest match', () => {
    expect(matchPath('/gpu/systems/4', entries)).toBe(entries[1])
    expect(matchPath('/gpu/jobs', entries)).toBe(entries[0])
  })

  it('does not take a common beginning for a match', () => {
    expect(matchPath('/gpus', entries)).toBeUndefined()
  })
})

const stubs = {
  UIcon: { template: '<i />' },
  UDropdownMenu: {
    props: ['items'],
    template: `<div><slot /><a v-for="i in items" :key="i.label" class="entry" :data-test="i['data-test']"
      :aria-current="i['aria-current']" :href="i.to" @click="i.onSelect?.()">{{ i.label }}</a></div>`,
  },
}

const keys = ['one', 'two', 'three', 'four']
const tabs = keys.map(key => ({ key, label: key }))
const links = keys.map(key => ({ key, label: key, to: `/p/${key}` }))

/** Every tab is 100 wide, the row as wide as the case says. */
let rowWidth = 1000

function render(props: Record<string, unknown>) {
  return mount(BaseKitTabRow, { props: props as never, global: { stubs }, attachTo: document.body })
}

const shown = (w: ReturnType<typeof render>) => w.findAll('.basekit-tab-row-list > *').filter(t => t.attributes('data-hidden') === undefined).map(t => t.text())
const inMenu = (w: ReturnType<typeof render>) => w.findAll('.entry').map(t => t.text())

describe('BaseKitTabRow', () => {
  beforeEach(() => {
    rowWidth = 1000
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100)
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => rowWidth)
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.mocked(useRoute).mockReturnValue({ path: '/', params: {}, query: {}, hash: '' } as never)
    document.body.innerHTML = ''
  })

  it('shows no menu while everything fits', async () => {
    const w = render({ items: tabs, active: 'one' })
    await nextTick()
    expect(shown(w)).toEqual(keys)
    expect(w.find('[data-test="tab-more"]').exists()).toBe(false)
  })

  it('moves what does not fit into the menu, in order', async () => {
    rowWidth = 320
    const w = render({ items: tabs, active: 'one' })
    await nextTick()
    expect(shown(w)).toEqual(['one', 'two'])
    expect(inMenu(w)).toEqual(['three', 'four'])
    expect(w.find('[data-test="tab-more"]').text()).toBe('More')
  })

  it('names the active tab on the button instead of pulling it forward', async () => {
    rowWidth = 450
    const w = render({ items: tabs, active: 'one' })
    await w.setProps({ active: 'four' })
    await nextTick()
    rowWidth = 400
    await w.setProps({ items: [...tabs] })
    await nextTick()
    expect(shown(w)[0]).toBe('one')
    const more = w.find('[data-test="tab-more"]')
    expect(more.text()).toBe('four')
    expect(more.find('[data-tab-line]').exists()).toBe(true)
    expect(w.findAll('[data-tab-line]')).toHaveLength(1)
    expect(w.find('[data-test="tab-menu-four"]').attributes('aria-current')).toBe('true')
  })

  it('reports a choice from the menu', async () => {
    rowWidth = 320
    const w = render({ items: tabs, active: 'one' })
    await nextTick()
    await w.find('[data-test="tab-menu-four"]').trigger('click')
    expect(w.emitted('select')).toEqual([['four']])
  })

  it('renders links when every item has an address and finds the active one itself', async () => {
    vi.mocked(useRoute).mockReturnValue({ path: '/p/two/7', params: {}, query: {}, hash: '' } as never)
    rowWidth = 320
    const w = render({ items: links, label: 'Areas' })
    await nextTick()
    expect(w.find('nav').attributes('aria-label')).toBe('Areas')
    expect(w.find('[role="tab"]').exists()).toBe(false)
    expect(w.find('[data-test="tab-two"]').attributes('aria-current')).toBe('page')
    expect(w.find('[data-test="tab-menu-four"]').attributes('href')).toBe('/p/four')
  })

  it('walks into the menu with the arrow keys and keeps the focus on the current tab', async () => {
    rowWidth = 320
    const w = render({ 'items': tabs, 'active': 'two', 'onSelect': (key: string) => w.setProps({ active: key } as never) })
    await nextTick()
    await w.find('[data-test="tab-two"]').trigger('keydown', { key: 'ArrowRight' })
    await nextTick()
    await nextTick()
    await nextTick()
    expect(w.emitted('select')!.at(-1)).toEqual(['three'])
    expect(document.activeElement?.getAttribute('data-test')).toBe('tab-more')
  })
})
