import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { useOptimistic } from '../app/composables/useOptimistic'

function deferred() {
  let resolve = () => {}
  let reject = (_: Error) => {}
  const promise = new Promise<void>((a, b) => { resolve = a; reject = b })
  return { promise, resolve, reject }
}

describe('useOptimistic', () => {
  it('shows the new value at once and then follows the source', async () => {
    const source = ref(false)
    const { value, pending, set } = useOptimistic(source)
    const request = deferred()
    const done = set(true, async () => { await request.promise; source.value = true })
    expect([value.value, pending.value, source.value]).toEqual([true, true, false])
    request.resolve()
    await done
    expect([value.value, pending.value]).toEqual([true, false])
    source.value = false
    expect(value.value).toBe(false)
  })

  it('goes back on a failure and passes it on', async () => {
    const { value, set } = useOptimistic(ref(1))
    await expect(set(2, () => Promise.reject(new Error('offline')))).rejects.toThrow('offline')
    expect(value.value).toBe(1)
  })

  it('does not let an earlier answer take back a later choice', async () => {
    const { value, pending, set } = useOptimistic(ref('a'))
    const [first, second] = [deferred(), deferred()]
    const one = set('b', () => first.promise)
    const two = set('c', () => second.promise)
    first.reject(new Error('late'))
    await expect(one).rejects.toThrow('late')
    expect([value.value, pending.value]).toEqual(['c', true])
    second.resolve()
    await two
    expect(pending.value).toBe(false)
  })
})
