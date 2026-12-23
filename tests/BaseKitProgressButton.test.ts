import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import BaseKitProgressButton from '../app/components/BaseKitProgressButton.vue'

function setup(props: Record<string, unknown> = {}) {
  let report: (percent: number) => void = () => {}
  let resolve = () => {}
  let reject = (_: Error) => {}
  const action = vi.fn((r: typeof report) => { report = r; return new Promise<void>((a, b) => { resolve = a; reject = b }) })
  const errorHandler = vi.fn()
  const w = mount(BaseKitProgressButton, {
    props: { action, label: 'Upload', ...props },
    global: { stubs: { UButton: { template: '<button><slot /></button>' } }, config: { errorHandler } },
  })
  return { w, action, errorHandler, button: w.get('button'), status: () => w.attributes('data-status'), report: (p: number) => report(p), resolve: () => resolve(), reject: (e: Error) => reject(e) }
}

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('BaseKitProgressButton', () => {
  it('shows the progress and then leads to the result', async () => {
    const t = setup({ doneLabel: 'Open file' })
    await t.button.trigger('click')
    const bar = () => t.w.get('[role="progressbar"]')
    expect(bar().attributes('aria-valuenow')).toBeUndefined()

    t.report(42.4)
    await flushPromises()
    expect(bar().attributes('aria-valuenow')).toBe('42')
    t.report(180)
    await flushPromises()
    expect(bar().attributes('aria-valuenow')).toBe('100')

    await t.button.trigger('click')
    expect(t.action).toHaveBeenCalledTimes(1)

    t.resolve()
    await flushPromises()
    await vi.advanceTimersByTimeAsync(350)
    expect(t.status()).toBe('done')
    expect(t.button.text()).toBe('Open file')
    await t.button.trigger('click')
    expect(t.w.emitted('open')).toHaveLength(1)
    expect(t.action).toHaveBeenCalledTimes(1)
  })

  it('comes back as it was without a label for the result', async () => {
    const t = setup()
    await t.button.trigger('click')
    t.resolve()
    await flushPromises()
    await vi.advanceTimersByTimeAsync(350)
    expect(t.status()).toBe('idle')
    expect(t.w.emitted('done')).toHaveLength(1)
  })

  it('comes back without a word when the action was cancelled', async () => {
    const t = setup({ action: async () => false, doneLabel: 'Open file' })
    await t.button.trigger('click')
    await flushPromises()
    expect(t.status()).toBe('idle')
    expect(t.w.emitted('done')).toBeUndefined()
    expect(t.errorHandler).not.toHaveBeenCalled()
  })

  it('comes back on a failure and passes the error on', async () => {
    const t = setup({ doneLabel: 'Open file' })
    const error = new Error('offline')
    await t.button.trigger('click')
    t.reject(error)
    await flushPromises()
    expect(t.status()).toBe('idle')
    expect(t.w.emitted('done')).toBeUndefined()
    expect(t.errorHandler.mock.calls[0]?.[0]).toBe(error)
  })
})
