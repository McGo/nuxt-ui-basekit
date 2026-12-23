/**
 * Lets a copy of an element fly to another one, in an arc.
 *
 *   await flyTo(picture, cartButton)
 *   cart.count++
 *
 * Shows where something went: into the cart, the archive, the clipboard. The
 * original stays where it is, only a copy flies. It resolves on arrival, so
 * the number at the target can change at that very moment. The motion level of
 * `from` applies: at `none` and `light` nothing flies and it resolves at once.
 *
 * An arc, because nothing that is thrown travels in a straight line, and
 * because the eye follows a curve more easily across a busy page.
 *
 * The copy hangs at the end of the document. What takes its look from a parent
 * (`.list .item`) loses it there; scoped styles and utilities travel along.
 */
import { motionAt } from './motion'

export interface FlyToOptions {
  /** In milliseconds. */
  duration?: number
  /** Height of the arc above the straight line, in pixels. Follows the distance by default. */
  lift?: number
}

const STEPS = 24

export interface FlyPoint { x: number, y: number }

/** Places along the arc from the origin to `to`. */
export function arc(to: FlyPoint, lift: number): FlyPoint[] {
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = i / STEPS
    // A parabola on top of the straight line, zero at both ends
    return { x: to.x * t, y: to.y * t - 4 * lift * t * (1 - t) }
  })
}

export async function flyTo(from: Element, to: Element, options: FlyToOptions = {}): Promise<void> {
  const { travel, pace } = motionAt(from)
  if (!travel || !from.animate) return

  const [a, b] = [from.getBoundingClientRect(), to.getBoundingClientRect()]
  const way = { x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2 }
  const lift = options.lift ?? Math.min(160, Math.hypot(way.x, way.y) * 0.3) * travel
  // Small enough at the end to disappear into the target
  const end = Math.min(1, b.width * 0.6 / (a.width || 1), b.height * 0.6 / (a.height || 1))

  const copy = from.cloneNode(true) as HTMLElement
  for (const el of [copy, ...copy.querySelectorAll('[id]')]) el.removeAttribute('id')
  copy.setAttribute('aria-hidden', 'true')
  copy.inert = true
  Object.assign(copy.style, {
    position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    margin: '0', zIndex: '1000', pointerEvents: 'none', transition: 'none',
  })
  document.body.append(copy)

  const points = arc(way, lift)
  const flight = copy.animate(
    points.map(({ x, y }, i) => {
      const t = i / STEPS
      return { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(1 + (end - 1) * t * t).toFixed(3)})`, opacity: t > 0.85 ? (1 - t) / 0.15 : 1 }
    }),
    { duration: options.duration ?? 620 * pace, easing: 'cubic-bezier(0.45, 0, 0.4, 1)', fill: 'forwards' },
  )
  try {
    await flight.finished
  }
  catch {
    // Cut short: the thing counts as arrived
  }
  finally {
    copy.remove()
  }
}
