# Motion Components

> Concept document — Status: **implemented** (four rounds, motion levels, existing components brought in line)

## Purpose

Components whose motion says something: that an action went through, where a
thing came from, what belongs together. The ideas come from five Instagram
reels (listed below), the names are kept so they can be found again.

## Functional Description

An idea becomes part of the package when it helps in an admin frontend. What
only decorates a landing page stays out until somebody needs it. Design rules
without a component of their own (Fitts's law, Hick's law, no bounce on
everyday UI, shorter exits) apply to all components.

## Technical Description

- CSS and the Web Animations API, no animation library.
- Curve, duration and distance come from the tokens in `basekit.css`.
- Under `prefers-reduced-motion` nothing travels, fades remain. What informs
  stays, such as the fill of `BaseKitHoldButton`.
- Nothing plays on the first render.
- A gesture is never the only way: keyboard and screen reader get their own.
- An existing component is extended before a new one is added.

## Motion Levels

How much moves is adjustable, for the whole app and per component, with
the same steps everywhere:

| Level | Meaning |
|-------|---------|
| `none` | States change at once |
| `light` | Fades and colours only, nothing travels |
| `enhanced` | Today's behaviour, the default |
| `max` | Longer ways, more time, movements swing past their end |

- Four steps rather than `none / default / max`: `light` is the step an admin
  frontend with much data needs, and a value called `default` turns ambiguous
  once an app sets its own default.
- The app sets its level once, a `motion` prop overrides it where it makes
  sense. Components without motion do not get the prop.
- `prefers-reduced-motion` always wins and caps the level at `light`.
- What informs stays at every level, such as the fill of `BaseKitHoldButton` or
  the bar of `BaseKitProgressButton`.
- `variant` (`mask`, `roll`, `settle`) says what kind of motion, the level says
  how much. Both stay separate.

The level is the attribute `data-basekit-motion`. `basekit.css` turns it into
three factors (`--basekit-travel`, `--basekit-pace`, `--basekit-fade`) that the
components multiply distances and times with, so no component knows the levels.
Movements run by script read the same factors through `motionAt()`. A test
fails when a component states a duration without a factor.

## Sources

| Reel | Account |
|------|---------|
| [DhRXzUyhXnd](https://www.instagram.com/reels/DhRXzUyhXnd/), same tips in [DgOXXIOtR2O](https://www.instagram.com/reels/DgOXXIOtR2O/) | li.on.ai, theecommguy |
| [DhQghd8CJpE](https://www.instagram.com/reels/DhQghd8CJpE/) | li.on.ai |
| [DhB18uut7Kn](https://www.instagram.com/reels/DhB18uut7Kn/) | theecommguy |
| [DgJO_e6tVkF](https://www.instagram.com/reels/DgJO_e6tVkF/) | theecommguy |

## Already covered

| Idea | Where |
|------|-------|
| Checkmark draw | `BaseKitDoneMark` |
| Delete collapse | `BaseKitCollapse`, `BaseKitFlow` |
| Drag lift | `BaseKitSortable` |
| Stagger list rows | `BaseKitReveal` (`index`) |
| Tab pill glide, origin aware menu, toast stack | Nuxt UI |

## Change Log

| Date | Change |
|------|--------|
| 2026-12-23 | Initial concept |
| 2026-12-23 | Remaining candidates built, motion levels proposed |
| 2026-12-23 | Motion levels built |
| 2026-12-23 | Existing components brought in line, rubber band dropped |
