import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitChartShare from '../app/components/charts/BaseKitChartShare.vue'

function render(props: Record<string, unknown> = {}) {
  return mount(BaseKitChartShare, { props: { value: 20, max: 30, ...props } })
}

describe('BaseKitChartShare', () => {
  it('fills relative to the whole', () => {
    expect(render().find('[data-value]').attributes('style')).toContain('width: 66.66')
  })

  it('draws the rest behind the value in the muted colour', () => {
    const rest = render({ rest: 10 }).find('[data-rest]')
    expect(rest.attributes('style')).toContain('--basekit-chart-muted')
    expect(rest.attributes('style')).toContain('width: 33.33')
  })

  it('never runs past the track', () => {
    const wrapper = render({ value: 40, rest: 10 })
    expect(wrapper.find('[data-value]').attributes('style')).toContain('width: 100%')
    expect(wrapper.find('[data-rest]').exists()).toBe(true)
  })

  it('stays empty without a whole', () => {
    expect(render({ max: 0 }).find('[data-value]').attributes('style')).toContain('width: 0%')
  })

  it('names the share for assistive technology', () => {
    expect(render({ label: 'Online' }).find('[role="meter"]').attributes('aria-label')).toContain('Online')
  })
})
