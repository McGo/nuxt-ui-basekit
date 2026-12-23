import { afterEach, describe, expect, it, vi } from 'vitest'
import { arc, flyTo } from '../app/utils/fly-to'

afterEach(() => { vi.unstubAllGlobals(); document.body.innerHTML = '' })

describe('flyTo', () => {
  it('starts and ends on the straight line and rises in between', () => {
    const points = arc({ x: 200, y: -100 }, 60)
    expect(points[0]).toEqual({ x: 0, y: -0 })
    expect(points.at(-1)).toEqual({ x: 200, y: -100 })
    expect(points[12]).toEqual({ x: 100, y: -110 })
  })

  it('flies a copy without ids and clears it away, also when cut short', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    document.body.innerHTML = '<div id="a"><b id="b">x</b></div><div id="c"></div>'
    const seen: string[] = []
    vi.spyOn(Element.prototype, 'animate').mockImplementation(function (this: Element) {
      seen.push(this.outerHTML)
      return { finished: Promise.reject(new Error('cancelled')) } as unknown as Animation
    })
    await flyTo(document.querySelector('#a')!, document.querySelector('#c')!)
    expect(seen[0]).not.toContain('id=')
    expect(document.body.children).toHaveLength(2)
    vi.restoreAllMocks()
  })

  it('arrives at once under reduced motion', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    document.body.innerHTML = '<div id="a"></div><div id="c"></div>'
    await flyTo(document.querySelector('#a')!, document.querySelector('#c')!)
    expect(document.body.children).toHaveLength(2)
  })
})
