/**
 * How much moves. The same four steps for the whole application, for a part of
 * a page and for a single component:
 *
 * - `none`: states change at once.
 * - `light`: fades and colours, nothing travels.
 * - `enhanced`: the default.
 * - `max`: longer ways, more time, movements swing a little past their end.
 *
 * The level is an attribute, and what it means is written in `basekit.css` as
 * three factors that every component multiplies its distances and times with.
 * The nearest attribute upwards counts:
 *
 *   // nuxt.config.ts, for the whole application
 *   app: { head: { htmlAttrs: { 'data-basekit-motion': 'light' } } }
 *
 *   <section data-basekit-motion="none">…</section>
 *   <BaseKitCard motion="max" … />
 *
 * Whoever asks the system for less motion gets `light` at most, whatever the
 * application says. What informs stays at every level: the fill of a held
 * button, a progress bar, a spinner.
 */
export type BaseKitMotion = 'none' | 'light' | 'enhanced' | 'max'

export interface MotionFactors {
  level: BaseKitMotion
  /** For distances and scales. 0 means that nothing travels. */
  travel: number
  /** For the time a movement takes. */
  pace: number
  /** For the time a fade takes. */
  fade: number
}

/** What applies at an element, for movements that are run by script. */
export function motionAt(el?: Element | null): MotionFactors {
  const style = getComputedStyle(el ?? document.documentElement)
  const read = (name: string) => style.getPropertyValue(`--basekit-${name}`).trim()
  // Without the stylesheet, in a test for example, the default applies
  const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  const factor = (name: string, fallback: number) => {
    const value = Number.parseFloat(read(name))
    return Number.isNaN(value) ? fallback : value
  }
  return {
    level: (read('level') || (calm ? 'light' : 'enhanced')) as BaseKitMotion,
    travel: factor('travel', calm ? 0 : 1),
    pace: factor('pace', calm ? 0 : 1),
    fade: factor('fade', 1),
  }
}
