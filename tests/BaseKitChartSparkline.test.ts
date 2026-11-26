import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitChartSparkline from '../app/components/charts/BaseKitChartSparkline.vue'

function render(props: Record<string, unknown> = {}) {
  return mount(BaseKitChartSparkline, { props: { points: [3, 5, 4, 8], ...props } })
}

describe('BaseKitChartSparkline', () => {
  it('draws one line through all points', () => {
    const d = render().find('path').attributes('d')!
    expect(d.match(/[ML]/g)).toEqual(['M', 'L', 'L', 'L'])
  })

  it('breaks the line at null instead of dropping to zero', () => {
    const d = render({ points: [3, null, 4, 8] }).find('path').attributes('d')!
    expect(d.match(/M/g)).toHaveLength(2)
  })

  it('marks the last point, skipping trailing gaps', () => {
    const wrapper = render({ points: [3, 5, null] })
    expect(wrapper.find('[data-last]').exists()).toBe(true)
  })

  it('draws a threshold only when one is given', () => {
    expect(render().find('[data-threshold]').exists()).toBe(false)
    expect(render({ threshold: 6 }).find('[data-threshold]').exists()).toBe(true)
  })

  it('summarises last, lowest and highest value for assistive technology', () => {
    const label = render({ ariaLabel: 'CPU' }).find('svg').attributes('aria-label')!
    expect(label).toContain('CPU')
    expect(label).toContain('Last: 8')
    expect(label).toContain('Lowest: 3')
    expect(label).toContain('Highest: 8')
  })

  it('says "no data" instead of drawing a flat line when everything is missing', () => {
    const wrapper = render({ points: [null, null] })
    expect(wrapper.find('path').exists()).toBe(false)
    expect(wrapper.find('svg').attributes('aria-label')).toBe('No data')
  })
})
