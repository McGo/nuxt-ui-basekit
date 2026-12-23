import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseKitFileUpload from '../app/components/BaseKitFileUpload.vue'

const file = new File(['x'], 'a.png')
const setup = (props: Record<string, unknown> = {}) => mount(BaseKitFileUpload, { props, global: { stubs: { UIcon: { template: '<i />' } } } })
const drop = (w: ReturnType<typeof setup>) => w.trigger('drop', { dataTransfer: { files: [file, file] } })
const dragged = (w: ReturnType<typeof setup>) => w.classes().includes('basekit-upload--drag')

describe('BaseKitFileUpload', () => {
  it('hands up what is dropped, one file unless several are allowed', async () => {
    const one = setup()
    await drop(one)
    expect(one.emitted('select')![0]![0]).toHaveLength(1)
    const many = setup({ multiple: true })
    await drop(many)
    expect(many.emitted('select')![0]![0]).toHaveLength(2)
  })

  it('stays marked while the file moves across the icon inside', async () => {
    const w = setup()
    await w.trigger('dragover')
    await w.trigger('dragleave', { relatedTarget: w.get('i').element })
    expect(dragged(w)).toBe(true)
    await w.trigger('dragleave', { relatedTarget: document.body })
    expect(dragged(w)).toBe(false)
  })

  it('shows the progress and takes no further file meanwhile', async () => {
    const w = setup({ progress: 41.6 })
    expect(w.get('[role="progressbar"]').attributes('aria-valuenow')).toBe('42')
    await w.trigger('dragover')
    expect(dragged(w)).toBe(false)
    await drop(w)
    expect(w.emitted('select')).toBeUndefined()

    await w.setProps({ progress: undefined })
    expect(w.find('[role="progressbar"]').exists()).toBe(false)
    await drop(w)
    expect(w.emitted('select')).toHaveLength(1)
  })
})
