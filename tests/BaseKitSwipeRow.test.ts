import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import BaseKitSwipeRow from '../app/components/BaseKitSwipeRow.vue'

const actions = [{ key: 'archive', label: 'Archive' }, { key: 'delete', label: 'Delete', color: 'error' as const }]

function setup(props: Record<string, unknown> = {}) {
  const clicked = vi.fn()
  const w = mount(BaseKitSwipeRow, {
    props: { actions, ...props },
    slots: { default: () => 'Invoice' },
    attrs: { onClick: clicked },
    global: { stubs: { UIcon: true } },
    attachTo: document.body,
  })
  const content = w.get('[data-test="swipe-content"]').element
  let time = 0
  const send = async (type: string, x: number, y = 0, after = 100) => {
    const event = new Event(type, { bubbles: true, cancelable: true })
    time += after
    Object.defineProperties(event, {
      clientX: { value: x }, clientY: { value: y }, pointerId: { value: 1 }, button: { value: 0 }, timeStamp: { value: time },
    })
    content.dispatchEvent(event)
    await nextTick()
  }
  const offset = () => Number.parseFloat((w.element as HTMLElement).style.getPropertyValue('--basekit-swipe'))
  return { w, send, offset, clicked, isOpen: () => w.attributes('data-open') === 'true' }
}

describe('BaseKitSwipeRow', () => {
  it('stays open past half of the actions and closes before it', async () => {
    const far = setup()
    await far.send('pointerdown', 200)
    await far.send('pointermove', 100, 0, 1000)
    expect(far.offset()).toBe(100)
    await far.send('pointerup', 100)
    expect(far.isOpen()).toBe(true)
    expect(far.offset()).toBe(152)

    const near = setup()
    await near.send('pointerdown', 200)
    await near.send('pointermove', 150, 0, 1000)
    await near.send('pointerup', 150)
    expect(near.isOpen()).toBe(false)
    expect(near.offset()).toBe(0)
  })

  it('opens on a short but quick flick', async () => {
    const { send, isOpen } = setup()
    await send('pointerdown', 200)
    await send('pointermove', 165, 0, 30)
    await send('pointerup', 165, 0, 10)
    expect(isOpen()).toBe(true)
  })

  it('gives way slowly past the full width', async () => {
    const { send, offset } = setup()
    await send('pointerdown', 400)
    await send('pointermove', 148)
    expect(offset()).toBe(152 + 100 * 0.25)
  })

  it('leaves vertical movement to the page', async () => {
    const { send, offset } = setup()
    await send('pointerdown', 200, 0)
    await send('pointermove', 195, 40)
    await send('pointermove', 60, 45)
    expect(offset()).toBe(0)
  })

  it('swallows the click after a drag, and the tap that closes', async () => {
    const { w, send, isOpen, clicked } = setup()
    const content = w.get('[data-test="swipe-content"]')
    await send('pointerdown', 200)
    await send('pointermove', 80)
    await send('pointerup', 80)
    await content.trigger('click')
    expect(isOpen()).toBe(true)

    await send('pointerdown', 80)
    await send('pointerup', 80)
    await content.trigger('click')
    expect(isOpen()).toBe(false)
    expect(clicked).not.toHaveBeenCalled()

    await content.trigger('click')
    expect(clicked).toHaveBeenCalledTimes(1)
  })

  it('opens for the keyboard and reports the action', async () => {
    const { w, isOpen } = setup()
    const button = w.get('[data-test="swipe-action-delete"]')
    await button.trigger('focusin')
    expect(isOpen()).toBe(true)
    await button.trigger('click')
    expect(w.emitted('select')).toEqual([['delete']])
    await w.trigger('keydown', { key: 'Escape' })
    expect(isOpen()).toBe(false)
  })

  it('closes on a press outside', async () => {
    const { isOpen } = setup({ open: true })
    expect(isOpen()).toBe(true)
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(isOpen()).toBe(false)
  })
})
