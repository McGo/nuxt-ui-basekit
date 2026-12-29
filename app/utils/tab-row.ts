/** The arithmetic behind `BaseKitTabRow`, apart from the DOM so it can be tested. */

export interface FitTabs {
  /** Natural width of every tab, in display order. */
  widths: number[]
  /** Width of the row. */
  available: number
  /** Gap between two tabs. */
  gap: number
  /** Width of the menu button while it says "More". */
  more: number
  /** What the menu button needs beyond the tab whose name it takes: gap and arrow. */
  arrow: number
  /** Index of the active tab, -1 for none. */
  active: number
}

/**
 * How many tabs stay in the row; the rest moves into the menu.
 *
 * The order never changes. An active tab that does not fit is therefore not
 * pulled forward, its name goes onto the menu button instead, and the button's
 * width depends on which one that is.
 */
export function fitTabs({ widths, available, gap, more, arrow, active }: FitTabs): number {
  const total = widths.reduce((sum, w) => sum + w, 0) + gap * Math.max(0, widths.length - 1)
  // Not laid out yet, or hidden: nothing to decide
  if (available <= 0 || total <= available) return widths.length

  let used = total
  for (let n = widths.length - 1; n > 0; n--) {
    used -= widths[n]! + gap
    const button = active >= n ? widths[active]! + arrow : more
    if (used + gap + button <= available) return n
  }
  return 0
}

/** The entry whose `to` matches the path, or lies above it. The longest wins. */
export function matchPath<T extends { to?: unknown }>(path: string, entries: T[]): T | undefined {
  let best: T | undefined
  let length = -1
  for (const entry of entries) {
    if (typeof entry.to !== 'string' || !entry.to) continue
    const hit = path === entry.to || path.startsWith(entry.to.endsWith('/') ? entry.to : `${entry.to}/`)
    if (hit && entry.to.length > length) {
      best = entry
      length = entry.to.length
    }
  }
  return best
}
