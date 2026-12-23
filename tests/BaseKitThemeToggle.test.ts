import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitThemeToggle from '../app/components/BaseKitThemeToggle.vue'
import { inkOutlines, inkWipe } from '../app/utils/ink-wipe'

afterEach(() => {
  vi.unstubAllGlobals()
  delete (document as { startViewTransition?: unknown }).startViewTransition
})

const parse = (outline: string) => outline.slice(8, -1).split(', ').map(p => p.split(' ').map(Number.parseFloat) as [number, number])

/** Shortest distance from the origin to any edge of the outline. */
function innerRadius(points: [number, number][], x: number, y: number): number {
  return Math.min(...points.map(([ax, ay], i) => {
    const [bx, by] = points[(i + 1) % points.length]!
    const [dx, dy] = [bx - ax, by - ay]
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
    return Math.hypot(ax + t * dx - x, ay + t * dy - y)
  }))
}

describe('BaseKitThemeToggle', () => {
  it('names what a click does and changes the model', async () => {
    const w = mount(BaseKitThemeToggle, {
      props: { dark: false },
      global: { stubs: { UButton: { template: '<button><slot /></button>' }, BaseKitIconSwap: true } },
    })
    expect(w.get('button').attributes('aria-label')).toBe('Switch to dark mode')
    await w.get('button').trigger('click')
    expect(w.emitted('update:dark')).toEqual([[true]])
  })
})

describe('inkOutlines', () => {
  it.each([0, 0.2, 0.5, 0.77])('starts at the spot and ends past the farthest corner (seed %s)', (seed) => {
    const outlines = inkOutlines(900, 30, 1000, 700, seed).map(parse)
    expect(new Set(outlines.map(o => o.length)).size).toBe(1)
    expect(outlines[0]!.every(([x, y]) => x === 900 && y === 30)).toBe(true)
    expect(innerRadius(outlines.at(-1)!, 900, 30)).toBeGreaterThan(Math.hypot(900, 670))
  })
})

describe('inkWipe', () => {
  it('simply changes where the browser has no view transitions', async () => {
    const change = vi.fn()
    await inkWipe(change)
    expect(change).toHaveBeenCalledTimes(1)
  })

  it('simply changes where not even fades are wanted', async () => {
    const start = vi.fn()
    Object.assign(document, { startViewTransition: start })
    vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: (name: string) => name === '--basekit-fade' ? '0' : '' }))
    const change = vi.fn()
    await inkWipe(change)
    expect(change).toHaveBeenCalledTimes(1)
    expect(start).not.toHaveBeenCalled()
  })

  it('takes its class away again, even when the wipe is cut short', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    Object.assign(document, {
      startViewTransition: (update: () => Promise<void>) => ({ ready: Promise.reject(new Error('skipped')), finished: update() }),
    })
    const seen: boolean[] = []
    await inkWipe(() => { seen.push(document.documentElement.classList.contains('basekit-wipe')) })
    expect(seen).toEqual([true])
    expect(document.documentElement.classList.contains('basekit-wipe')).toBe(false)
  })
})
