import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import BaseKitRubberBand from '../app/components/BaseKitRubberBand.vue'

beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('matchMedia', () => ({ matches: false })) })
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

function setup(scrollTop: number, props: Record<string, unknown> = {}) {
  const w = mount(BaseKitRubberBand, { props })
  Object.defineProperties(w.element, { clientHeight: { value: 200 }, scrollHeight: { value: 500 } })
  w.element.scrollTop = scrollTop
  const send = async (type: string, y = 0) => {
    const event = Object.assign(new Event(type, { cancelable: true }), { touches: [{ clientY: y }] })
    w.element.dispatchEvent(event)
    await nextTick()
    return event
  }
  const wheel = async (deltaY: number) => {
    w.element.dispatchEvent(Object.assign(new Event('wheel'), { deltaY, ctrlKey: false }))
    await nextTick()
  }
  const offset = () => Number(/translateY\((-?[\d.]+)px\)/.exec(w.get('[data-test="rubber-content"]').attributes('style') ?? '')?.[1] ?? 0)
  return { send, wheel, offset }
}

describe('BaseKitRubberBand', () => {
  it('gives way at the top, less and less, and springs back', async () => {
    const { send, offset } = setup(0)
    await send('touchstart', 100)
    expect((await send('touchmove', 200)).defaultPrevented).toBe(true)
    const first = offset()
    await send('touchmove', 300)
    expect(first).toBeGreaterThan(0)
    expect(first).toBeLessThan(100)
    expect(offset() - first).toBeLessThan(first)
    await send('touchend')
    expect(offset()).toBe(0)
  })

  it('gives way at the bottom in the other direction', async () => {
    const { send, offset } = setup(300)
    await send('touchstart', 200)
    await send('touchmove', 100)
    expect(offset()).toBeLessThan(0)
  })

  it('leaves scrolling in between alone', async () => {
    const { send, offset } = setup(150)
    await send('touchstart', 100)
    expect((await send('touchmove', 200)).defaultPrevented).toBe(false)
    expect(offset()).toBe(0)
  })

  it('leaves the top to pull-to-refresh with edges="end"', async () => {
    const { send, offset } = setup(0, { edges: 'end' })
    await send('touchstart', 100)
    await send('touchmove', 200)
    expect(offset()).toBe(0)
  })

  it('answers the wheel and settles by itself', async () => {
    const { wheel, offset } = setup(300)
    await wheel(100)
    expect(offset()).toBeLessThan(0)
    await vi.advanceTimersByTimeAsync(90)
    expect(offset()).toBe(0)
  })
})
