import { nextTick } from 'vue'
import { motionAt } from './motion'

/**
 * Lets a change of the whole page spread out from one spot, like ink.
 *
 *   inkWipe(() => { colorMode.preference = 'dark' }, button)
 *
 * The browser takes a picture of the page before and after (`View Transitions`),
 * and the new one is uncovered through a growing outline. Where the browser does
 * not know that, the change simply happens. The motion level of `from` applies:
 * at `light` the new page fades in, at `none` it is there.
 */

/** Points of the outline. Fewer show corners, more only cost. */
const POINTS = 240
const STEPS = 8
const DURATION = 750
const FADE = 250

/**
 * The outlines the ink passes through, as `clip-path` values with the same
 * number of points each, so the browser can move from one to the next.
 *
 * The edge bulges in three waves of different length and drifts while it grows.
 * The last outline covers the farthest corner even in its deepest dent.
 */
export function inkOutlines(x: number, y: number, width: number, height: number, seed = Math.random()): string[] {
  const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y))
  const phase = seed * Math.PI * 2
  const DENT = 0.24
  // Between two points the edge is a straight line and cuts the arc a little
  const end = reach / (1 - DENT) / Math.cos(Math.PI / POINTS) * 1.02

  return Array.from({ length: STEPS + 1 }, (_, step) => {
    const t = step / STEPS
    const points = Array.from({ length: POINTS }, (_, i) => {
      const angle = i / POINTS * Math.PI * 2
      const wave = 0.5 * Math.sin(3 * angle + phase + t)
        + 0.3 * Math.sin(7 * angle - phase * 2 - t * 2)
        + 0.2 * Math.sin(13 * angle + phase * 3)
      const radius = end * t * (1 + DENT * wave)
      return `${(x + Math.cos(angle) * radius).toFixed(1)}px ${(y + Math.sin(angle) * radius).toFixed(1)}px`
    })
    return `polygon(${points.join(', ')})`
  })
}

let running = 0

export async function inkWipe(change: () => void | Promise<void>, from?: Element | null): Promise<void> {
  if (typeof document === 'undefined' || typeof document.startViewTransition !== 'function') return void await change()
  const { travel, pace, fade } = motionAt(from)
  if (!fade) return void await change()

  const box = from?.getBoundingClientRect()
  const x = box ? box.left + box.width / 2 : window.innerWidth / 2
  const y = box ? box.top + box.height / 2 : window.innerHeight / 2

  const root = document.documentElement
  // Switches off the cross-fade of the browser and every colour transition
  // underneath, see basekit.css
  root.classList.add('basekit-wipe')
  running++

  try {
    const transition = document.startViewTransition(async () => {
      await change()
      await nextTick()
    })
    // Rejects when another wipe takes over; the change has happened regardless
    transition.ready.then(() => {
      root.animate(
        travel ? { clipPath: inkOutlines(x, y, window.innerWidth, window.innerHeight) } : { opacity: [0, 1] },
        { duration: travel ? DURATION * pace : FADE * fade, easing: 'cubic-bezier(0.45, 0, 0.6, 1)', pseudoElement: '::view-transition-new(root)', fill: 'both' },
      )
    }).catch(() => {})
    await transition.finished
  }
  finally {
    if (--running === 0) root.classList.remove('basekit-wipe')
  }
}
