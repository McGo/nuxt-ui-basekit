import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitAvatarStack from '../app/components/BaseKitAvatarStack.vue'

const items = ['Anna', 'Ben', 'Carla', 'Deniz'].map(name => ({ key: name, name }))
const setup = (max: number) => mount(BaseKitAvatarStack, { props: { items, max }, global: { stubs: { UAvatar: true } } })

describe('BaseKitAvatarStack', () => {
  it('sums up what does not fit and still names everybody', () => {
    const w = setup(2)
    expect(w.findAll('[data-test="avatar"]')).toHaveLength(2)
    expect(w.get('[data-test="avatar-rest"]').text()).toContain('+2')
    expect(w.findAll('.sr-only').map(e => e.text()).join(', ')).toBe('Anna, Ben, Carla, Deniz')
  })

  it('shows no number when all fit', () => {
    expect(setup(4).find('[data-test="avatar-rest"]').exists()).toBe(false)
  })
})
