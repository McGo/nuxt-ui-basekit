import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import BaseKitActionButton from '../app/components/BaseKitActionButton.vue'

const UButton = { props: ['color'], template: '<button :data-color="color"><slot /></button>' }

function setup(action: () => unknown, props: Record<string, unknown> = {}, errorHandler = vi.fn()) {
  const w = mount(BaseKitActionButton, {
    props: { action, ...props },
    global: { stubs: { UButton, UIcon: true }, config: { errorHandler } },
  })
  const button = w.get('[data-test="action-button"]')
  return { w, button, errorHandler, status: () => button.attributes('data-status') }
}

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('BaseKitActionButton', () => {
  it('waits for the promise, confirms and goes back', async () => {
    let resolve = () => {}
    const { w, button, status } = setup(() => new Promise<void>((r) => { resolve = r }), { hold: 1000 })
    expect(status()).toBe('idle')

    await button.trigger('click')
    expect(status()).toBe('pending')
    expect(button.attributes('aria-busy')).toBe('true')
    expect(w.emitted('done')).toBeUndefined()

    resolve()
    await flushPromises()
    expect(status()).toBe('done')
    expect(button.attributes('data-color')).toBe('success')
    expect(w.get('[data-test="action-status"]').text()).toBe('Saved')
    expect(w.emitted('done')).toHaveLength(1)

    await vi.advanceTimersByTimeAsync(1000)
    expect(status()).toBe('idle')
    expect(w.get('[data-test="action-status"]').text()).toBe('')
  })

  it('runs once, however often it is clicked while pending', async () => {
    const action = vi.fn(() => new Promise(() => {}))
    const { button } = setup(action)
    await button.trigger('click')
    await button.trigger('click')
    expect(action).toHaveBeenCalledTimes(1)
  })

  it('confirms nothing when the action answers false', async () => {
    const { w, button, status } = setup(() => false)
    await button.trigger('click')
    await flushPromises()
    expect(status()).toBe('idle')
    expect(w.emitted('done')).toBeUndefined()
  })

  it('goes back on a failure and passes the error on', async () => {
    const error = new Error('offline')
    const { w, button, status, errorHandler } = setup(() => Promise.reject(error))
    await button.trigger('click')
    await flushPromises()
    expect(status()).toBe('idle')
    expect(w.emitted('done')).toBeUndefined()
    expect(errorHandler.mock.calls[0]?.[0]).toBe(error)
  })

  it('confirms the full time again after a second run', async () => {
    const { button, status } = setup(() => true, { hold: 1000 })
    await button.trigger('click')
    await flushPromises()
    await vi.advanceTimersByTimeAsync(800)
    await button.trigger('click')
    await flushPromises()
    await vi.advanceTimersByTimeAsync(800)
    expect(status()).toBe('done')
  })

  it('hides the face that does not apply from screen readers', async () => {
    const { w, button } = setup(() => true, { label: 'Send', doneLabel: 'Sent' })
    const hidden = (face: string) => w.get(`.basekit-action__face--${face}`).attributes('aria-hidden')
    expect([hidden('idle'), hidden('done')]).toEqual(['false', 'true'])
    await button.trigger('click')
    await flushPromises()
    expect([hidden('idle'), hidden('done')]).toEqual(['true', 'false'])
  })
})
