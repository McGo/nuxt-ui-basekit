import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitHoldButton from '../app/components/BaseKitHoldButton.vue'

const UButton = { template: '<button><slot /></button>' }

function setup() {
  const w = mount(BaseKitHoldButton, { props: { label: 'Hold to delete', duration: 1000 }, global: { stubs: { UButton } } })
  const button = w.get('[data-test="hold-button"]')
  return { w, button, confirmed: () => w.emitted('confirm')?.length ?? 0, status: () => button.attributes('data-status') }
}

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('BaseKitHoldButton', () => {
  it('confirms once after the full time', async () => {
    const { button, confirmed } = setup()
    await button.trigger('pointerdown', { button: 0 })
    await vi.advanceTimersByTimeAsync(999)
    expect(confirmed()).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(confirmed()).toBe(1)
    await button.trigger('pointerup')
    await button.trigger('click')
    await vi.advanceTimersByTimeAsync(5000)
    expect(confirmed()).toBe(1)
  })

  it.each(['pointerup', 'pointerleave', 'pointercancel', 'blur'])('does nothing after an early %s', async (event) => {
    const { button, confirmed, status } = setup()
    await button.trigger('pointerdown', { button: 0 })
    await vi.advanceTimersByTimeAsync(600)
    await button.trigger(event)
    await vi.advanceTimersByTimeAsync(3000)
    expect(confirmed()).toBe(0)
    expect(status()).toBe('idle')
  })

  it('takes a held key, and its repeats do not start over', async () => {
    const { button, confirmed } = setup()
    await button.trigger('keydown', { key: 'Enter' })
    await vi.advanceTimersByTimeAsync(600)
    await button.trigger('keydown', { key: 'Enter', repeat: true })
    await vi.advanceTimersByTimeAsync(400)
    expect(confirmed()).toBe(1)
  })

  it('never confirms by double click', async () => {
    const { button, confirmed, status } = setup()
    for (let i = 0; i < 2; i++) {
      await button.trigger('pointerdown', { button: 0 })
      await vi.advanceTimersByTimeAsync(60)
      await button.trigger('pointerup')
      await button.trigger('click')
    }
    expect(confirmed()).toBe(0)
    expect(status()).toBe('idle')
  })

  it('asks a second time after a bare click, as a screen reader sends it', async () => {
    const { w, button, confirmed } = setup()
    await button.trigger('click')
    expect(confirmed()).toBe(0)
    expect(button.text()).toBe('Press again to confirm')
    expect(w.get('[data-test="hold-status"]').text()).toBe('Press again to confirm')
    await button.trigger('click')
    expect(confirmed()).toBe(1)
  })

  it('forgets the first bare click after a while', async () => {
    const { button, confirmed } = setup()
    await button.trigger('click')
    await vi.advanceTimersByTimeAsync(5000)
    expect(button.text()).toBe('Hold to delete')
    await button.trigger('click')
    expect(confirmed()).toBe(0)
  })
})
