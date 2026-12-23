# Epic 01: Motion Components

> Derived from: [Motion Components](../concept/01-motion-components.md)
> Status: **done**, except for trying it on a phone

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

### [E-01.07] BaseKitExpandCard — "Expand the same element"
- [x] The card itself grows into the large view and shrinks back to its place
- [x] Focus moves in and returns, Escape closes

### [E-01.08] Backdrop of the dialogs — "Stage the focus"
- [x] Background of `ConfirmModal` and `RecordPicker` is dimmed and blurred

### [E-01.09] Mask variant of BaseKitReveal — "Reveal with masks"
- [x] An image is uncovered from one edge

### [E-01.10] useOptimistic() — "Doherty threshold"
- [x] The surface answers at once and goes back when the request fails

### [E-01.11] Rolling digits for BaseKitNumber — "Number odometer"
- [x] Only digits that change roll, screen readers get the final value

### [E-01.12] BaseKitProgressButton — "Button to progress"
- [x] Same place and height throughout, the focus stays
- [x] Works without a percentage; failure and cancelling bring the button back

### [E-01.13] BaseKitSearchExpand — "Search expand"
- [x] Takes the focus on opening, returns it on Escape, stays open with text in it

### [E-01.14] BaseKitAvatarStack — "Avatar fan-out"
- [x] Nothing beside it moves, all names readable for screen readers

### [E-01.15] BaseKitRubberBand, "Rubber band past the edge", dropped
Built and taken out again before a release: Safari does it by itself, and
elsewhere hardly anybody expects the gesture.

### [E-01.16] Settle variant of BaseKitReveal — "Follow-through"
- [x] The parts of a card arrive after the card

### [E-01.17] flyTo() — "Move in arcs"
- [x] Resolves on arrival, clears its copy away, instant under reduced motion

### [E-01.19] Motion levels
- [x] `none`, `light`, `enhanced`, `max` for the app, for an area and per component
- [x] `enhanced` keeps the previous distances and times
- [x] `prefers-reduced-motion` caps the level at `light`
- [x] The gallery has a switch to compare the levels

### [E-01.18] Bring existing components up to the same standard
Changes what existing projects see.
- [x] `BaseKitTabs`: the underline glides to the active tab
- [x] `BaseKitPageBar`: confirmation in the button, the message fades in
- [x] `BaseKitPullToRefresh`: rubber resistance, `BaseKitIconSwap`, reduced motion
- [x] `BaseKitFileUpload`: calm drag state without flicker, progress
- [x] `BaseKitChartMeter`, `BaseKitChartBars`: bars move to a new value
- [x] `BaseKitStatTile`: value through `BaseKitNumber`
- [x] `BaseKitCheckButton`: pop without overshoot
- [x] `BaseKitChoiceCard`: button turns into the badge
- [x] `BaseKitCollapse`, `BaseKitStrike`: curve from the token

## Open

- E-01.05, E-01.03 and `BaseKitPullToRefresh`: try the gestures on a real phone
