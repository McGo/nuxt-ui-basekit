import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitChartStrip from '../app/components/charts/BaseKitChartStrip.vue'

const FROM = '2026-11-01T00:00:00Z'
const TO = '2026-11-03T00:00:00Z'

function render(props: Record<string, unknown> = {}) {
  return mount(BaseKitChartStrip, {
    props: {
      from: FROM,
      to: TO,
      segments: [
        { start: '2026-11-01T00:00:00Z', end: '2026-11-01T12:00:00Z', state: 'ok' },
        { start: '2026-11-01T18:00:00Z', end: '2026-11-02T00:00:00Z', state: 'error', label: 'offline' },
        { start: '2026-11-02T00:00:00Z', end: '2026-11-03T00:00:00Z', state: 'ok' },
      ],
      ...props,
    },
  })
}

const states = (w: ReturnType<typeof render>) => w.findAll('rect[data-state]').map(r => r.attributes('data-state'))

describe('BaseKitChartStrip', () => {
  it('fills uncovered time with "no data" instead of leaving it out', () => {
    expect(states(render())).toEqual(['ok', 'none', 'error', 'ok'])
  })

  it('hatches "no data" rather than colouring it', () => {
    const none = render().findAll('rect[data-state="none"]')[0]!
    expect(none.attributes('fill')).toBe('url(#basekit-strip-none)')
  })

  it('takes state colours from their own tokens, not the series palette', () => {
    const error = render().find('rect[data-state="error"]')
    expect(error.attributes('fill')).toBe('var(--basekit-state-error)')
  })

  it('clips segments to the range', () => {
    const w = render({ segments: [{ start: '2026-10-30T00:00:00Z', end: '2026-11-05T00:00:00Z', state: 'warn' }] })
    expect(states(w)).toEqual(['warn'])
  })

  it('reads out state and label per segment', () => {
    const label = render().findAll('rect[data-state="error"]')[0]!.attributes('aria-label')!
    expect(label).toContain('Down')
    expect(label).toContain('offline')
  })

  it('sizes the tooltip to its text, so it does not wrap near the right edge', async () => {
    const w = render()
    await w.findAll('rect[data-state="error"]')[0]!.trigger('pointerenter')
    expect(w.find('div.absolute').classes()).toContain('w-max')
  })

  it('drops the axis in compact mode', () => {
    expect(render().findAll('text').length).toBeGreaterThan(0)
    expect(render({ compact: true }).findAll('text')).toHaveLength(0)
  })
})
