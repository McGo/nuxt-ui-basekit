import { computed, shallowRef, toValue, type ComputedRef, type MaybeRefOrGetter, type ShallowRef } from 'vue'

/**
 * Shows the new value at once and lets the server catch up.
 *
 *   const { value: liked, set: setLiked } = useOptimistic(() => props.post.liked)
 *
 *   <button :aria-pressed="liked" @click="setLiked(!liked, () => like(post))">
 *
 * Until `commit` settles the hoped-for value covers the one from `source`.
 * Afterwards `source` counts again: after a success it carries the new value,
 * after a failure still the old one, and the surface goes back by itself. So
 * `commit` should return the promise of the request *and the reload after it*,
 * as with `useDelayedCheck()`.
 *
 * A failure is passed on to the caller of `set`. Going back without a word looks
 * like a click that did not register, so tell the user.
 *
 * Several calls in a row: the last one decides what is shown, and an earlier
 * answer does not make the surface jump back in between. The requests themselves
 * are not put in order.
 *
 * For what is quick, likely to succeed and easy to take back. A payment waits
 * for its answer, see `BaseKitActionButton`.
 */
export interface Optimistic<T> {
  /** What to show. */
  value: ComputedRef<T>
  /** An answer is still outstanding. */
  pending: ComputedRef<boolean>
  set: (next: T, commit: () => unknown) => Promise<void>
}

export function useOptimistic<T>(source: MaybeRefOrGetter<T>): Optimistic<T> {
  const hoped: ShallowRef<{ value: T } | null> = shallowRef(null)

  async function set(next: T, commit: () => unknown): Promise<void> {
    const mine = { value: next }
    hoped.value = mine
    try {
      await commit()
    }
    finally {
      if (hoped.value === mine) hoped.value = null
    }
  }

  return {
    value: computed(() => hoped.value ? hoped.value.value : toValue(source)),
    pending: computed(() => hoped.value !== null),
    set,
  }
}
