import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitDoneMark from '../app/components/BaseKitDoneMark.vue'
import BaseKitFlow from '../app/components/BaseKitFlow.vue'
import BaseKitNumber from '../app/components/BaseKitNumber.vue'
import BaseKitSwap from '../app/components/BaseKitSwap.vue'

afterEach(() => { vi.unstubAllGlobals() })

describe('BaseKitNumber', () => {
  it('stands still on the first render and runs on a change', async () => {
    let frame: FrameRequestCallback = () => {}
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { frame = cb; return 1 })
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    const w = mount(BaseKitNumber, { props: { value: 48, format: String } })
    const [visible, spoken] = [w.get('[aria-hidden]'), w.get('.sr-only')]
    expect(visible.text()).toBe('48')

    await w.setProps({ value: 12 })
    expect(spoken.text()).toBe('12')
    frame(performance.now() + 100)
    await w.vm.$nextTick()
    const between = Number(visible.text())
    expect(between).toBeGreaterThan(12)
    expect(between).toBeLessThan(48)
    expect(Number.isInteger(between)).toBe(true)
    frame(performance.now() + 5000)
    await w.vm.$nextTick()
    expect(visible.text()).toBe('12')
  })

  it('jumps under reduced motion', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const w = mount(BaseKitNumber, { props: { value: 48, format: String } })
    await w.setProps({ value: 12 })
    expect(w.get('[aria-hidden]').text()).toBe('12')
  })
})

describe('BaseKitNumber, rolling', () => {
  it('turns each digit straight to its new value and keeps the places from the right', async () => {
    const w = mount(BaseKitNumber, { props: { value: 98, variant: 'roll', format: String } })
    const digits = () => w.findAll('.basekit-number__strip').map(s => (s.element as HTMLElement).style.getPropertyValue('--basekit-digit'))
    expect(digits()).toEqual(['9', '8'])
    const ones = w.findAll('.basekit-number__strip')[1]!.element

    await w.setProps({ value: 103 })
    expect(digits()).toEqual(['1', '0', '3'])
    expect(w.findAll('.basekit-number__strip')[2]!.element).toBe(ones)
    expect(w.get('.sr-only').text()).toBe('103')
  })

  it('leaves separators alone', () => {
    const w = mount(BaseKitNumber, { props: { value: 1248, variant: 'roll' } })
    expect(w.findAll('.basekit-number__place')).toHaveLength(5)
    expect(w.findAll('.basekit-number__strip')).toHaveLength(4)
  })
})

describe('BaseKitDoneMark', () => {
  it('plays only when it becomes done', async () => {
    expect(mount(BaseKitDoneMark, { props: { done: true } }).classes()).not.toContain('basekit-done--play')
    const w = mount(BaseKitDoneMark)
    expect(w.find('svg').exists()).toBe(false)
    await w.setProps({ done: true })
    expect(w.classes()).toContain('basekit-done--play')
  })
})

describe('BaseKitFlow', () => {
  const render = (tag: string, child: string) => mount(BaseKitFlow, {
    props: { tag }, slots: { default: `<${child} key="a">x</${child}>` }, global: { stubs: { TransitionGroup: false } },
  })

  it('renders the requested element', () => {
    expect(render('ul', 'li').element.tagName).toBe('UL')
  })

  it('pins a leaving element and drops a table row at once', () => {
    const w = render('ul', 'li')
    const leave = (el: HTMLElement) => { w.findComponent({ name: 'TransitionGroup' }).vm.$emit('before-leave', el); return el.style }
    expect(leave(document.createElement('li')).position).toBe('absolute')
    expect(leave(document.createElement('tr')).display).toBe('none')
  })

  it('measures all rows before the first one leaves the flow', () => {
    const w = render('ul', 'li')
    const list = document.createElement('ul')
    const rows = [0, 1].map(() => list.appendChild(document.createElement('li')))
    // Like a browser: a row moves up once the one above it is out of the flow
    rows.forEach((row, i) => Object.defineProperty(row, 'offsetTop', {
      get: () => rows.slice(0, i).filter(r => r.style.position !== 'absolute').length * 40,
    }))
    for (const row of rows) w.findComponent({ name: 'TransitionGroup' }).vm.$emit('before-leave', row)
    expect(rows.map(r => r.style.top)).toEqual(['0px', '40px'])
  })
})

describe('BaseKitSwap', () => {
  it('keeps the element while the id stays the same', async () => {
    const w = mount(BaseKitSwap, { props: { id: 'a' }, slots: { default: 'x' } })
    const before = w.get('.basekit-swap__item').element
    await w.setProps({ id: 'a' })
    expect(w.get('.basekit-swap__item').element).toBe(before)
    await w.setProps({ id: 'b' })
    expect(w.get('.basekit-swap__item').element).not.toBe(before)
  })
})
