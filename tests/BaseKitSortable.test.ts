import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitSortable from '../app/components/BaseKitSortable.vue'

type Row = { id: string }
const items: Row[] = ['a', 'b', 'c', 'd'].map(id => ({ id }))

function list(props: Record<string, unknown> = {}) {
  const w = mount(BaseKitSortable as never, {
    props: { items, label: (r: Row) => r.id, ...props },
    slots: { default: ({ item }: { item: Row }) => item.id },
    global: { stubs: { UIcon: true } },
    attachTo: document.body,
  })
  // No layout in the test environment: four rows of 40 px
  w.findAll('[data-test="sortable-row"]').forEach((row, i) => {
    Object.defineProperty(row.element, 'offsetTop', { value: i * 40, configurable: true })
    Object.defineProperty(row.element, 'offsetHeight', { value: 40, configurable: true })
  })
  const grip = (i: number) => w.findAll('[data-test="sortable-grip"]')[i]!
  return {
    w, grip,
    text: () => w.findAll('[data-test="sortable-row"]').map(r => r.text()).join(''),
    order: () => (w.emitted('reorder')?.at(-1)?.[0] as Row[] | undefined)?.map(r => r.id).join(''),
    async drag(i: number, by: number) {
      await grip(i).trigger('pointerdown', { button: 0, pageY: 100, pointerId: 1 })
      await grip(i).trigger('pointermove', { pageY: 100 + by, pointerId: 1 })
    },
  }
}

describe('BaseKitSortable', () => {
  it('moves a row down and up', async () => {
    const down = list()
    await down.drag(0, 85)
    await down.grip(0).trigger('pointerup')
    expect(down.order()).toBe('bcad')
    expect(down.text()).toBe('bcad')

    const up = list()
    await up.drag(3, -500)
    await up.grip(3).trigger('pointerup')
    expect(up.order()).toBe('dabc')
  })

  it('makes room while dragging and reports only on drop', async () => {
    const l = list()
    await l.drag(0, 45)
    expect(l.w.findAll('[data-test="sortable-row"]')[1]!.attributes('style')).toContain('translateY(-40px)')
    expect(l.order()).toBeUndefined()
  })

  it('stays silent when the row ends where it started', async () => {
    const l = list()
    await l.drag(1, 10)
    await l.grip(1).trigger('pointerup')
    expect(l.w.emitted('reorder')).toBeUndefined()
  })

  it('takes a drag back on Escape', async () => {
    const l = list()
    await l.drag(0, 85)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await l.grip(0).trigger('pointerup')
    expect(l.w.emitted('reorder')).toBeUndefined()
    expect(l.text()).toBe('abcd')
  })

  it('works with the keyboard, keeps the focus and reads the place out', async () => {
    const l = list()
    await l.grip(1).trigger('keydown', { key: 'ArrowUp' })
    expect(l.order()).toBe('bacd')
    expect(l.w.get('[aria-live]').text()).toBe('b: 1 of 4')
    expect(document.activeElement).toBe(l.grip(0).element)
    await l.grip(0).trigger('keydown', { key: 'End' })
    expect(l.order()).toBe('acdb')
  })

  it('goes back when the old list is handed in again', async () => {
    const l = list()
    await l.grip(0).trigger('keydown', { key: 'End' })
    await l.w.setProps({ items: [...items] } as never)
    expect(l.text()).toBe('abcd')
  })

  it('has no grips when disabled', () => {
    expect(list({ disabled: true }).w.find('[data-test="sortable-grip"]').exists()).toBe(false)
  })
})
