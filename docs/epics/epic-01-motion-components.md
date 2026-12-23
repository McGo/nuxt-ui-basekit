# Epic 01: Motion Components

> Derived from: [Motion Components](../concept/01-motion-components.md)
> Status: **in progress**

Every ticket includes a sample in the playground, tests and an entry in
`COMPONENTS.md`.

## Resolved

### [E-01.01] BaseKitIconSwap — "Crossfade icons with blur"
- [x] Both icons share the spot during the change, nothing plays on the first render

### [E-01.02] BaseKitActionButton — "Pulse to confirm"
- [x] Waits for the promise, confirms success only, passes errors on
- [x] Keeps its width and the focus

### [E-01.03] BaseKitHoldButton — "Hold to confirm"
- [x] Letting go early, leaving and scrolling cancel; a double click never confirms
- [x] Works with a held key, and with two bare clicks from a screen reader

### [E-01.04] Skeleton slot of BaseKitPending — "Skeleton handoff"
- [x] Content takes over from top to bottom without a jump
- [x] Without the slot nothing changes

### [E-01.05] BaseKitSwipeRow — "Swipe actions"
- [x] Vertical scrolling stays with the page, one row open at most
- [x] Actions reachable by keyboard

### [E-01.06] BaseKitThemeToggle and inkWipe() — "Dark-mode wipe"
- [x] Spreads from the button, plain change without View Transitions or under reduced motion

## Open

### [E-01.07] BaseKitExpandCard — "Expand the same element"
- [ ] The card itself grows into the large view and shrinks back to its place
- [ ] Focus moves in and returns, Escape closes

### [E-01.08] Backdrop of the dialogs — "Stage the focus"
- [ ] Background of `ConfirmModal` and `RecordPicker` is dimmed and blurred

### [E-01.09] Mask variant of BaseKitReveal — "Reveal with masks"
- [ ] An image is uncovered from one edge

### [E-01.10] useOptimistic() — "Doherty threshold"
- [ ] The surface answers at once and goes back when the request fails

### [E-01.11] Rolling digits for BaseKitNumber — "Number odometer"
- [ ] Only digits that change roll, screen readers get the final value

### [E-01.12] Further candidates, not decided
- Button to progress, Search expand, Avatar fan-out, Rubber band
- Follow-through (contents settle after the card), Move in arcs (an item flies to its target)
