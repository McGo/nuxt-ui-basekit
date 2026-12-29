# Components

Every component below ships with the layer and is globally available — no
import. Screenshots are generated from `playground/`; see
[Regenerating](#regenerating) at the bottom.

Each file carries its own reasoning in the header comment: what it does, when
it is the right choice, and when it is not. What follows is the short version.

- [Structure](#structure) — [BaseKitPageBar](#basekitpagebar) · [BaseKitTabs](#basekittabs) · [BaseKitSectionTabs](#basekitsectiontabs) · [BaseKitSettingRow](#basekitsettingrow) · [BaseKitFormSection](#basekitformsection) · [BaseKitSection](#basekitsection) · [BaseKitResizeHandle](#basekitresizehandle) · [BaseKitEmptyState](#basekitemptystate) · [BaseKitChoiceCard](#basekitchoicecard) · [BaseKitPending](#basekitpending) · [BaseKitNextStep](#basekitnextstep) · [BaseKitDigest](#basekitdigest) · [BaseKitReveal](#basekitreveal)
- [Cards](#cards) — [BaseKitCard](#basekitcard) · [BaseKitRecordCard](#basekitrecordcard) · [BaseKitFoldCard](#basekitfoldcard) · [BaseKitExpandCard](#basekitexpandcard)
- [Motion](#motion) — [BaseKitFlow](#basekitflow) · [BaseKitSwap](#basekitswap) · [BaseKitNumber](#basekitnumber) · [BaseKitDoneMark](#basekitdonemark) · [BaseKitIconSwap](#basekiticonswap) · [BaseKitActionButton](#basekitactionbutton) · [BaseKitHoldButton](#basekitholdbutton) · [BaseKitThemeToggle](#basekitthemetoggle) · [BaseKitProgressButton](#basekitprogressbutton) · [BaseKitSearchExpand](#basekitsearchexpand) · [BaseKitAvatarStack](#basekitavatarstack)
- [Lists](#lists) — [BaseKitDataTable](#basekitdatatable) · [BaseKitSortable](#basekitsortable) · [BaseKitSwipeRow](#basekitswiperow) · [BaseKitList](#basekitlist) · [BaseKitStatTile](#basekitstattile) · [BaseKitStatBand](#basekitstatband) · [BaseKitCheckButton](#basekitcheckbutton) · [BaseKitStrike](#basekitstrike) · [BaseKitCollapse](#basekitcollapse)
- [Pickers](#pickers) — [BaseKitRecordPicker](#basekitrecordpicker) · [BaseKitIconPicker](#basekiticonpicker) · [BaseKitFileUpload](#basekitfileupload)
- [Navigation](#navigation) — [BaseKitBackLink](#basekitbacklink) · [BaseKitViewLink](#basekitviewlink) · [BaseKitScopeBreadcrumb](#basekitscopebreadcrumb) · [BaseKitTabBar](#basekittabbar) · [BaseKitPullToRefresh](#basekitpulltorefresh)
- [Confirmation](#confirmation) — [BaseKitConfirmModal](#basekitconfirmmodal)
- [Text](#text) — [BaseKitMarkdownEditor](#basekitmarkdowneditor) · [BaseKitTextDiff](#basekittextdiff)
- [Charts](#charts) — [BaseKitChartFigure](#basekitchartfigure) · [BaseKitChartBars](#basekitchartbars) · [BaseKitChartColumns](#basekitchartcolumns) · [BaseKitChartDonut](#basekitchartdonut) · [BaseKitChartMeter](#basekitchartmeter) · [BaseKitChartSparkline](#basekitchartsparkline) · [BaseKitChartShare](#basekitchartshare) · [BaseKitChartStrip](#basekitchartstrip)

---

## Structure

### BaseKitPageBar

Keeps a page's main action in sight while the page scrolls: title on the left,
secondary links and the answer to the last click on the right, the action in
the corner. The same bar for an editor that saves and a list that creates —
two different headers would be two layouts to learn, for no gain.

The button confirms too: when `pending` ends and a new `feedback` comes with it,
it turns green for a moment. Without `feedback` it stays silent, because the end
of `pending` alone does not say that it worked. Clear `feedback` when the next
run starts, or the second "Saved" is no news.

**No listener, no button.** The action appears when you pass `@action` or fill
the `action` slot, and otherwise the corner stays empty. It was the other way
round until 0.7.3, and that was a trap: two thirds of the callers had to write
`<template #action />` to get rid of a "Save" they never asked for, and whoever
forgot shipped a button that looked real and did nothing.

`position: sticky`, so it attaches to whatever scrolls — the viewport in a
plain document, the panel body in a dashboard shell. It asks nothing of the
page but a place to stand.

It reaches out to the edges of a page padded like `UContainer` (1rem, 1.5rem
from `sm`, 2rem from `lg`) and pulls itself up by 1.5rem, so a container with
`pt-6` puts it flush under the header. A page padded otherwise sets
`--basekit-page-bar-inset`. The 1.5rem below the rule are the bar's own; put
the bar outside a `gap-*` grid, or the gaps add up. On a narrow screen the
actions wrap to a second line instead of pushing the page sideways.

```vue
<!-- an editor -->
<BaseKitPageBar :title="role.name" :pending="saving" :error="error" @action="save">
  <template #actions><BaseKitBackLink to="/roles" /></template>
</BaseKitPageBar>

<!-- a list that creates -->
<BaseKitPageBar title="Sections" :action-label="t('spaces.add')" action-icon="i-lucide-plus" @action="create" />

<!-- a list that only lists — no action, no button -->
<BaseKitPageBar :title="t('users.title')" />

<!-- tabs that each store on their own: the caller owns the corner -->
<BaseKitPageBar title="Group">
  <template #action><UButton @click="storeTab">Store tab</UButton></template>
</BaseKitPageBar>
```

### BaseKitTabs

Splits a page into sections — one named slot per tab, keyed by `key`. The
active tab is optional via `v-model`; without it the first one wins.

With `hash-nav` the active tab becomes addressable through the URL fragment
(`…/page#access`). Run only **one** tabset per page with `hash-nav`, and note
that the hash is applied `onMounted` on purpose: the server never sees it, so
a differing first render would be a hydration mismatch.

The line glides to the chosen tab and the content fades in, except for the tab
the page opens with. Tabs that do not fit into one line move into a menu, see
[BaseKitTabRow](#basekittabrow).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitTabs-dark.png">
  <img alt="BaseKitTabs" src="docs/media/BaseKitTabs-light.png">
</picture>

```vue
<BaseKitTabs :items="[
  { key: 'general', label: 'General', icon: 'i-lucide-settings' },
  { key: 'access', label: 'Access', icon: 'i-lucide-lock' },
]">
  <template #general>…</template>
  <template #access>…</template>
</BaseKitTabs>
```

### BaseKitTabRow

A row of tabs that never scrolls and never wraps. It measures itself; what does
not fit goes into a menu at the end. The order never changes: when the active
tab sits in the menu, the button takes its name and the line under it. There is
no breakpoint, the width of the row decides, and in a very narrow one only the
button is left. `BaseKitTabs` and `BaseKitSectionTabs` draw their rows with it.

If every item has a `to`, the row is a navigation with real links, and without
`active` the longest match on the current path is the active one. Otherwise it is
a tablist that reports `select`. Left and right walk through all tabs, also
those in the menu.

The button says `labels.more`. Colours: `--basekit-tab-active` for the name,
`--basekit-tab-line` for the line.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitTabRow-dark.png">
  <img alt="BaseKitTabRow" src="docs/media/BaseKitTabRow-light.png">
</picture>

```vue
<BaseKitTabRow label="Hosting" :items="[
  { key: 'sites', label: 'Websites', icon: 'i-lucide-globe', to: '/hosting/sites' },
  { key: 'servers', label: 'Servers', icon: 'i-lucide-server', to: '/hosting/servers', badge: 2 },
]" />
```

### BaseKitSectionTabs

The sections of one record — a customer, a project — and, where a section
holds more than one thing, a second and quieter row of sub-sections. A record
with fifteen tabs in one row does not fit on a laptop and hides the last five;
ten sections in a fixed order, with sub-sections where needed, do.

Where the selection lives is the caller's choice. `mode="query"` keeps it in
`?section=…&sub=…` (names via `query-keys`) and hands `{ section, sub }` to
the default slot, which draws the content. `mode="route"` treats every
sub-section as a page of its own with a `to`; active is the longest match on
the current path, and the default slot holds `<NuxtPage />`. A section with a
single sub-section shows no second row.

`legacy` rewrites a former query parameter once on mount — after regrouping
tabs, `?tab=time` from an old link becomes `?section=work&sub=time`. What does
not fit into a row moves into its menu. The bar comes unframed; `bar-class`
frames it and the `bar-top` slot puts an accent line or hint on top. With a line
instead of a frame, `--basekit-section-tabs-inset: 0rem` aligns both rows.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitSectionTabs-dark.png">
  <img alt="BaseKitSectionTabs" src="docs/media/BaseKitSectionTabs-light.png">
</picture>

```vue
<BaseKitSectionTabs
  :items="[
    { key: 'overview', label: 'Overview', icon: 'i-lucide-layout-dashboard', children: [{ key: 'overview', label: 'Overview' }] },
    { key: 'work', label: 'Work & time', icon: 'i-lucide-list-checks', children: [
      { key: 'tasks', label: 'Tasks', badge: 4 },
      { key: 'time', label: 'Time' },
    ] },
  ]"
  :legacy="{ param: 'tab', map: { time: ['work', 'time'] } }"
>
  <template #default="{ section, sub }">
    <TaskList v-if="sub === 'tasks'" />
    <TimeList v-else-if="sub === 'time'" />
  </template>
</BaseKitSectionTabs>
```

### BaseKitSettingRow

One setting inside a settings card. Title and control share a line, the
description sits underneath, aligned with the title. The `meta` slot takes an
extra line below the description.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitSettingRow-dark.png">
  <img alt="BaseKitSettingRow" src="docs/media/BaseKitSettingRow-light.png">
</picture>

```vue
<BaseKitSettingRow title="Notifications" description="Receive email and push">
  <USwitch v-model="notifications" />
</BaseKitSettingRow>
```

### BaseKitFormSection

A named group of fields inside a form: heading, optional description, fields
below. The point is the type ladder — section title `text-base font-semibold`,
section description `text-sm` muted, then `UFormField`'s own `text-sm
font-medium` label and `text-xs` help. A hand-rolled heading tends to land on
field-label weight, and the section then reads as a sibling of the fields it
contains.

Not a card and not a box. Framing every group turns a page of settings into a
page of boxes.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitFormSection-dark.png">
  <img alt="BaseKitFormSection" src="docs/media/BaseKitFormSection-light.png">
</picture>

```vue
<BaseKitFormSection title="Who may start topics?" description="Empty means everyone who can see it.">
  <UFormField label="Users"><USelectMenu … /></UFormField>
  <UFormField label="Roles"><USelectMenu … /></UFormField>
</BaseKitFormSection>
```

### BaseKitSection

A section of a page: heading, an optional link beside it ("All news"), the
content below. No surface and no border — sections part by heading and white
space. A page where every section is a card is a page of boxes, and the one
block that really stands apart, the next task or a form, has nothing left to
stand out with.

`BaseKitFormSection` is the same idea inside a form. This one is for a page:
start page, side column, detail view. `id` labels the section through its
heading, `as` sets the heading level, `dense` tightens it for a side column,
and the slot `action` replaces the link.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitSection-dark.png">
  <img alt="BaseKitSection" src="docs/media/BaseKitSection-light.png">
</picture>

```vue
<BaseKitSection id="latest" title="Latest" :link="{ label: 'All news', to: '/news' }">
  <BaseKitList variant="plain">…</BaseKitList>
</BaseKitSection>
```

### BaseKitOptionList

Choices with a stored key and a shown label, for anything where the label may
change without touching saved data — a membership status, a size, a type.
While a row's key is empty or still the slug of its label, typing the label
fills it; a key someone typed stays put. Keys listed in `lockedValues` are
already stored somewhere and cannot be edited. Reordering is by buttons, which
work on touch and with a keyboard; the lists are short.

```vue
<BaseKitOptionList v-model="options" :locked-values="savedKeys" :error="errors.options?.[0]" />
```

`v-model` is `Array<{ value: string, label: string }>`. Labels come from
`optionList` in `BaseKitLabels`.

### BaseKitResizeHandle

The edge between two panes, grabbed to move it. A fixed side panel is a guess
about content nobody has seen yet: three settings fit into 300 px, eleven do
not. Making the guess adjustable costs a strip of eight pixels.

The handle owns no width. It reports what the pointer did — `width` in,
`update:width` out — so the page decides what to do with the number and where
to keep it. `side` says which edge it sits on, so dragging widens rather than
narrows on either side of the screen.

Reachable without a pointer: it is a `separator` carrying its value, the arrow
keys move it in steps (times four with Shift), Home and End go to the limits.
A double click returns to `reset`, if one is given.

```vue
<BaseKitResizeHandle v-model:width="width" :min="280" :max="560" :reset="300" />
<aside :style="{ width: `${width}px` }"> … </aside>
```

### BaseKitEmptyState

Icon, an action-shaped headline, optional explanation, optional primary action
in the default slot.

`variant` separates the two cases that look alike and mean different things:
`empty` says nothing has been created yet and leads to the first step;
`search` confirms the query ran and offers a correction.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitEmptyState-dark.png">
  <img alt="BaseKitEmptyState" src="docs/media/BaseKitEmptyState-light.png">
</picture>

```vue
<BaseKitEmptyState title="No pages yet" description="Create your first page.">
  <UButton icon="i-lucide-plus">New page</UButton>
</BaseKitEmptyState>
```

### BaseKitChoiceCard

Pick one of a handful of variants that can be *shown* — themes, layouts,
templates. A dropdown gives you names only; here the preview sits right next
to the label. The `preview` slot takes the rendering. Once a choice has gone
through, its button turns into the badge in the same place.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitChoiceCard-dark.png">
  <img alt="BaseKitChoiceCard" src="docs/media/BaseKitChoiceCard-light.png">
</picture>

```vue
<BaseKitChoiceCard
  v-for="o in options" :key="o.id"
  :title="o.label" :active="o.id === activeId"
  @apply="activeId = o.id"
>
  <template #preview><MyPreview :option="o" /></template>
</BaseKitChoiceCard>
```

### BaseKitPending

A spinner while data is on its way, then the content.

Without it an empty form shows up first and fills itself a blink later. Whoever
types fast writes into a field that is about to be overwritten; whoever reads
slowly takes the record for empty. The spinner says *in a moment*, the empty
form says *nothing here* — and only one of those is true.

Set `label` only where the operation takes a while and has a name. On an
ordinary form the bare spinner is more honest than a word nobody reads.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitPending-dark.png">
  <img alt="BaseKitPending" src="docs/media/BaseKitPending-light.png">
</picture>

```vue
<BaseKitPending :pending="pending">
  <UForm …>
</BaseKitPending>
```

Where the shape of the content is known, the `skeleton` slot draws it in
advance. Once the data is in, the content takes over from top to bottom in the
same place. Give both the same measurements, or the page jumps after all.

```vue
<BaseKitPending :pending="pending">
  <template #skeleton><USkeleton class="h-40" /></template>
  <ArticleCard :article="article" />
</BaseKitPending>
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitPending-skeleton-dark.png">
  <img alt="BaseKitPending-skeleton" src="docs/media/BaseKitPending-skeleton-light.png">
</picture>

### BaseKitNextStep

What a record needs right now, and the buttons that move it on. A detail page
knows thirty things about a record; at any moment three of them matter. The
caller decides which, because required fields and blockers are rules of the
application.

Pass open points only. `tone` is `todo` (somebody has to do it), `warn` (it
stands in the way) or `info`. A point with `to` is a link, one with `action`
gets a button that comes back as `@select`.

The `description` slot takes a control in place of the sentence, the person in
charge as a menu for instance. The default slot closes the panel and takes a
field that belongs to the step, such as the one for a comment.

```vue
<BaseKitNextStep
  title="In progress"
  description="It is your turn."
  :points="[
    { key: 'estimate', label: 'Estimate is missing', action: 'Add' },
    { key: 'block', label: 'Blocked by ACME-12', tone: 'warn', to: '/tasks/ACME-12' },
  ]"
  @select="openField"
>
  <template #actions><UButton>To review</UButton></template>
</BaseKitNextStep>
```

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitNextStep-dark.png"><img src="docs/media/BaseKitNextStep-light.png" alt="BaseKitNextStep"></picture>

### BaseKitDigest

Where a record stands, in a few sentences, for text a machine writes and
rewrites. `pending` announces a newer version while the current one stays
readable; the new text fades in. `source` says who wrote it. Plain text,
escaped.

```vue
<BaseKitDigest label="Status" :text="summary.text" :pending="summary.pending" source="Written by AI · 2 min ago" />
```

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitDigest-dark.png"><img src="docs/media/BaseKitDigest-light.png" alt="BaseKitDigest"></picture>

### BaseKitReveal

Lets the large parts of a page arrive one after another: a short rise while
fading in, once, when the element is inserted. `index` is the place in the
order; the rhythm comes from `--basekit-stagger`. For three to six blocks per
page, not for rows.

```vue
<BaseKitReveal><header>…</header></BaseKitReveal>
<BaseKitReveal :index="1"><section>…</section></BaseKitReveal>
```

`variant="mask"` uncovers the block from its lower edge instead, for a picture
or a chart.

`variant="settle"` lets the parts of a card arrive a touch after the card itself.
Meant for one or two cards that appear on an action.

The matching page change comes with the stylesheet:

```ts
// nuxt.config.ts
app: { pageTransition: { name: 'basekit-page', mode: 'out-in' } }
```

All motion uses `--basekit-ease`, `--basekit-motion` and `--basekit-rise`, and
is off under `prefers-reduced-motion`.

---

## Cards

Pick by importance, not by taste. A page where every block wears the same
frame has no order.

### BaseKitCard

| `variant` | Looks like | For |
| --- | --- | --- |
| `outline` | a hairline | things side by side, the default |
| `raised` | a soft shadow | the one that matters most, at most one per view |
| `quiet` | a tinted ground | context that may be skipped |
| `edge` | a hairline and a coloured edge | something whose `tone` says something |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitCard-dark.png">
  <img alt="BaseKitCard" src="docs/media/BaseKitCard-light.png">
</picture>

```vue
<BaseKitCard variant="edge" tone="warn" title="Sign-off missing" to="/tasks/12">
  <template #actions><UButton size="xs" icon="i-lucide-x" aria-label="Dismiss" /></template>
</BaseKitCard>
```

With `to` the card leads somewhere, with `clickable` it emits `select`. The
title is the actual link and its hit area covers the card, so buttons in
`actions` still work. Elsewhere in the card give them `class="relative z-1"`.
Only a card that leads somewhere lifts under the pointer.

### BaseKitRecordCard

One record of a list: number, title, state, progress. For lists that are
browsed; for comparing values across rows use `BaseKitDataTable`. `live` lets
the dot pulse while something works on the record by itself.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitRecordCard-dark.png">
  <img alt="BaseKitRecordCard" src="docs/media/BaseKitRecordCard-light.png">
</picture>

```vue
<BaseKitRecordCard id="ACME-12" title="New price list" status="Doing" tone="accent" :progress="60" to="/tasks/12">
  <template #footer>Anna · 2 hours ago</template>
</BaseKitRecordCard>
```

### BaseKitFoldCard

Shows one line and keeps the rest until asked. `summary` is what makes it worth
folding. The content stays mounted and is inert while folded.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitFoldCard-dark.png">
  <img alt="BaseKitFoldCard" src="docs/media/BaseKitFoldCard-light.png">
</picture>

```vue
<BaseKitFoldCard v-model:open="open" title="Rights" summary="3 of 40">…</BaseKitFoldCard>
```

### BaseKitExpandCard

A card that grows into its own large view and shrinks back to its place. Let
the large view begin with what the card shows, in the same spot, so that only
the rest seems to be added. It is a `UModal` underneath: the focus stays inside
and returns to the card, Escape closes. The `card` slot is rendered twice
during the movement, so it must not contain ids.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitExpandCard-dark.png">
  <img alt="BaseKitExpandCard" src="docs/media/BaseKitExpandCard-light.png">
</picture>

```vue
<BaseKitExpandCard title="Project brief">
  <template #card><div class="p-5"><h3>Project brief</h3></div></template>
  <div class="p-5"><h3>Project brief</h3> …</div>
</BaseKitExpandCard>
```

---

## Motion

Everything here shares `--basekit-ease`, `--basekit-motion` and
`--basekit-rise`, and is off under `prefers-reduced-motion`. Which one fits:

| What happens | Component |
| --- | --- |
| A page opens | `BaseKitReveal` around its large parts |
| Rows arrive, leave, change places | `BaseKitFlow` |
| The user puts rows in order | `BaseKitSortable` |
| One thing replaces another in the same spot | `BaseKitSwap` |
| One icon turns into another | `BaseKitIconSwap` |
| A button did its work | `BaseKitActionButton` |
| Something must not happen by accident | `BaseKitHoldButton` |
| A card becomes its large view | `BaseKitExpandCard` |
| The surface answers before the server | `useOptimistic()` |
| An upload or export runs for a while | `BaseKitProgressButton` |
| Search is the exception and room is short | `BaseKitSearchExpand` |
| Several people, names on demand | `BaseKitAvatarStack` |
| The contents of a card arrive after the card | `BaseKitReveal variant="settle"` |
| Something goes to another place on the page | `flyTo()` |
| Light turns to dark | `BaseKitThemeToggle` |
| Data arrives where a skeleton stood | `BaseKitPending` with `skeleton` |
| A number changes | `BaseKitNumber` |
| Something is finished | `BaseKitDoneMark`, `BaseKitStrike`, `BaseKitCheckButton` |
| Something folds away | `BaseKitCollapse`, `BaseKitFoldCard` |

### Motion levels

How much moves has the same four steps everywhere:

| Level | What happens |
|-------|--------------|
| `none` | States change at once |
| `light` | Fades and colours, nothing travels |
| `enhanced` | The default |
| `max` | Longer ways, more time, movements swing a little past their end |

Set it once for the application, for a part of a page, or on a component with
`motion`. The nearest one counts:

```ts
// nuxt.config.ts
app: { head: { htmlAttrs: { 'data-basekit-motion': 'light' } } }
```

```vue
<section data-basekit-motion="none">…</section>
<BaseKitCard motion="max" title="…" />
```

Every component in this chapter takes `motion`, and so do the other ones that
move: the cards, `BaseKitReveal`, `BaseKitDigest`, `BaseKitNextStep`,
`BaseKitPending`, `BaseKitSortable`, `BaseKitSwipeRow`, `BaseKitCheckButton`,
`BaseKitStrike`, `BaseKitCollapse`, `BaseKitTabs`, `BaseKitPageBar`,
`BaseKitPullToRefresh`, `BaseKitFileUpload`, `BaseKitStatTile`,
`BaseKitChoiceCard`, `BaseKitChartMeter` and `BaseKitChartBars`. Where only
colours change on hover there is no prop, the level around them applies.
`inkWipe()` and `flyTo()` use the level of the element they start from.

`prefers-reduced-motion` caps the level at `light`. What informs stays at every
level, such as the fill of `BaseKitHoldButton` or a spinner. Menus, dialogs and
toasts of Nuxt UI have their own animations and do not follow the level.

### BaseKitFlow

A list whose rows move instead of jumping. Every child needs a `:key` that
belongs to the record. Works in a grid and as `tag="tbody"`. The first render
stands still.

```vue
<BaseKitFlow tag="ul" class="grid grid-cols-3 gap-3">
  <li v-for="t in tasks" :key="t.id">…</li>
</BaseKitFlow>
```

### BaseKitSwap

Exchanges content in the same place and moves the height along, so what stands
below slides. `id` names what is shown.

```vue
<BaseKitSwap :id="editing ? 'form' : 'text'">
  <MyForm v-if="editing" />
  <p v-else>…</p>
</BaseKitSwap>
```

### BaseKitNumber

Runs to its new value on a change, never on the first render. Screen readers
get the final value only. `format` replaces the number format.

```vue
<BaseKitNumber :value="total" /> tasks
```

`variant="roll"` turns the digits like an odometer, only those that change. For
a single large figure; in a sentence or a table the default is enough.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitNumber-roll-dark.png">
  <img alt="BaseKitNumber-roll" src="docs/media/BaseKitNumber-roll-light.png">
</picture>

### useOptimistic()

Shows the new value at once and lets the server catch up. When the request
fails, the surface goes back and the error reaches the caller. `commit` should
return the promise of the request and the reload after it.

```ts
const { value: liked, set: setLiked } = useOptimistic(() => props.post.liked)

setLiked(!liked.value, () => like(props.post)).catch(showError)
```

### BaseKitDoneMark

A tick that draws itself when `done` turns true. Also built into
`BaseKitNextStep` as `done`.

```vue
<BaseKitDoneMark :done="!!task.closed_at" />
```

### BaseKitIconSwap

An icon that turns into another one: the old one shrinks into a blur, the new
one comes out of it. Runs when `name` changes, never on the first render. The
icon is decoration, so the control around it needs the label.

```vue
<UButton :aria-label="copied ? 'Copied' : 'Copy'" @click="copy">
  <BaseKitIconSwap :name="copied ? 'i-lucide-check' : 'i-lucide-copy'" />
</UButton>
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitIconSwap-dark.png">
  <img alt="BaseKitIconSwap" src="docs/media/BaseKitIconSwap-light.png">
</picture>

### BaseKitActionButton

A button that confirms its own work. `action` returns a promise; once it
resolves the button turns green, the tick draws itself and one pulse runs off
the edge. After `hold` (1800 ms) it is back. Resolving to `false` confirms
nothing, a rejection goes on to Vue's error handler. The button keeps its width
throughout. Labels default to `labels.save` and `labels.saved`; `size`,
`variant` and the rest reach the `UButton`.

```vue
<BaseKitActionButton :action="save" />
<BaseKitActionButton :action="send" label="Send" done-label="Sent" icon="i-lucide-send" />
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitActionButton-dark.png">
  <img alt="BaseKitActionButton" src="docs/media/BaseKitActionButton-light.png">
</picture>

### BaseKitHoldButton

A button that has to be held. The fill runs while it is held, letting go early
lets it run back and nothing has happened. Space and Enter are held the same
way. A screen reader sends a bare click instead: that one arms the button, a
second one confirms. A double click never does. For consequences that need a
sentence of explanation, `useConfirm()` stays the better choice.

```vue
<BaseKitHoldButton label="Hold to delete" icon="i-lucide-trash-2" @confirm="remove" />
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitHoldButton-dark.png">
  <img alt="BaseKitHoldButton" src="docs/media/BaseKitHoldButton-light.png">
</picture>

### BaseKitThemeToggle

Switches between light and dark, and the new theme spreads out from the button
like ink. Uses the View Transitions of the browser; without them, or under
reduced motion, the theme simply changes. For a switch somewhere else there is
`inkWipe(change, element)` in `nuxt-ui-basekit/app/utils/ink-wipe`.

```vue
<script setup lang="ts">
const mode = useColorMode()
const dark = computed({
  get: () => mode.value === 'dark',
  set: (on) => { mode.preference = on ? 'dark' : 'light' },
})
</script>

<template>
  <ClientOnly><BaseKitThemeToggle v-model:dark="dark" /></ClientOnly>
</template>
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitThemeToggle-dark.png">
  <img alt="BaseKitThemeToggle" src="docs/media/BaseKitThemeToggle-light.png">
</picture>

---

### BaseKitProgressButton

A button that turns into the progress of what it started, and then into the way
to the result. `action` gets a function that takes the percentage. Without
`done-label` the first button comes back at the end; a rejection brings it back
as well and goes on to Vue's error handler, `false` does so quietly.

For an answer within a second or two use `BaseKitActionButton`.

```vue
<BaseKitProgressButton
  label="Upload" icon="i-lucide-arrow-up" done-label="Open file"
  :action="report => upload(file, { onProgress: e => report(e.loaded / e.total * 100) })"
  @open="show(file)"
/>
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitProgressButton-dark.png">
  <img alt="BaseKitProgressButton" src="docs/media/BaseKitProgressButton-light.png">
</picture>

### BaseKitSearchExpand

A magnifier that widens into a search field. Left empty it closes, with text in
it it stays open. Escape first clears, then closes. The open width is
`--basekit-search-width`, 16 rem by default.

Where people search all the time, keep the field in the open.

```vue
<BaseKitSearchExpand v-model="query" placeholder="Search pages" />
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitSearchExpand-dark.png">
  <img alt="BaseKitSearchExpand" src="docs/media/BaseKitSearchExpand-light.png">
</picture>

### BaseKitAvatarStack

Faces in a pile that fans out under the pointer. The room for that is reserved,
so nothing beside it moves. Beyond `max` (5) the rest becomes a number. On touch
devices the pile stays a pile.

```vue
<BaseKitAvatarStack :items="members.map(m => ({ key: m.id, name: m.name, src: m.photo }))" label="Members" />
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitAvatarStack-dark.png">
  <img alt="BaseKitAvatarStack" src="docs/media/BaseKitAvatarStack-light.png">
</picture>

### flyTo()

Lets a copy of an element fly to another one in an arc and resolves on arrival.
Under reduced motion it resolves at once.

```ts
import { flyTo } from 'nuxt-ui-basekit/app/utils/fly-to'

await flyTo(picture, cartButton)
cart.count++
```

## Lists

### BaseKitSortable

A list whose order the user decides, by dragging. Only the grip starts a drag,
the rest of the row stays free for links and buttons. `reorder` hands back the
whole list once, on drop; hand in the old list again when saving fails. The
grip also takes the arrow keys, Home and End, and Escape cancels a drag.

```vue
<BaseKitSortable :items="statuses" :label="s => s.name" class="divide-y divide-default" @reorder="save">
  <template #default="{ item }">{{ item.name }}</template>
</BaseKitSortable>
```

### BaseKitDataTable

Sortable columns, a text filter and a create button. Client-side throughout —
rows are handed in, not fetched.

Cells render `row[key]` by default and are overridable per column via
`#cell-<key>="{ row, value }"`. Row actions go into `#actions="{ row }"`,
extra filters into `#toolbar`. `row-link` makes a column clickable: the
function receives the row and returns its target, or `null` where there is
none. Generic over the row type `T`, so slots hand `row` back typed.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitDataTable-dark.png">
  <img alt="BaseKitDataTable" src="docs/media/BaseKitDataTable-light.png">
</picture>

```vue
<BaseKitDataTable
  :columns="[{ key: 'title', label: 'Page', sortable: true }]"
  :rows="pages"
  :row-link="(row) => `/pages/${row.id}`"
  create-label="New page"
  @create="…"
/>
```

Narrow screens: `hideBelow` on a column (`sm`, `md`, `lg`, `xl`, `2xl`) hides
it below that breakpoint, header and cells together. `scrollable` lets the
whole table scroll sideways once its columns stop fitting. It is off by
default, because columns out of sight are columns nobody reads unless they
know to scroll. The two combine: drop the less important columns on a tablet,
scroll the rest on a phone.

```vue
<BaseKitDataTable
  scrollable
  :columns="[
    { key: 'email', label: 'Account', sortable: true },
    { key: 'created_at', label: 'Since', hideBelow: 'md' },
    { key: 'last_seen_at', label: 'Last seen', hideBelow: 'lg', class: 'whitespace-nowrap' },
  ]"
  :rows="users"
/>
```

### BaseKitList

Records of one kind as one surface with rules between them, filled with
`BaseKitListItem`. The alternative, a card per record, turns six tasks into six
boxes with six shadows, and the page reads as a pile rather than a list. The
rule says "next item"; a gap plus a border says "something else".

`BaseKitListItem` takes a title, a meta line and slots for `leading`,
`overline` and `trailing`. With `to` the whole row is the link, with a chevron;
a row with its own buttons should not take one. `tone` draws a short bar on the
inner edge and never carries the message alone — a badge or the meta line says
it in words. `as` makes the title a heading where the rows belong in the page
outline, and `muted` lets a settled row step back.

`variant="plain"` keeps the rules and drops the surface, for a list inside
something that already is one. `bleed` runs the list to the screen edge below
`sm`, by `--basekit-list-bleed` (1rem). Records compared column by column
belong in `BaseKitDataTable`.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitList-dark.png">
  <img alt="BaseKitList" src="docs/media/BaseKitList-light.png">
</picture>

```vue
<BaseKitList bleed>
  <BaseKitListItem title="Meter reading, week 2" meta="2 days overdue" tone="error" to="/tasks/3">
    <template #trailing><UBadge color="error" variant="subtle">Overdue</UBadge></template>
  </BaseKitListItem>
  <BaseKitListItem title="Window display" meta="due in 2 days" to="/tasks/4" />
</BaseKitList>
```

### BaseKitStatTile

A number with a label — the right shape for a single value.

A bar chart with exactly one bar says no more than the number itself and costs
four times the space. `tone` only colours when the value is above zero: *0 open
items* is not a warning, it is the normal state. The dot next to the number
carries the same message as the colour, because colour alone is none for
red-green deficiency. A new value is counted to, unless `display` replaces it.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitStatTile-dark.png">
  <img alt="BaseKitStatTile" src="docs/media/BaseKitStatTile-light.png">
</picture>

```vue
<BaseKitStatTile label="Broken links" :value="3" tone="alert" icon="i-lucide-unlink" />
```

### BaseKitStatBand

Several figures as one band with rules between them. Four `BaseKitStatTile`s
side by side are four boxes saying one thing — here is where you stand. The
band says it once. One line from `sm`, two by two below; an entry with `to` is
a link as a whole.

`tone: 'alert'` and `display` work as on the tile: colour only above zero, with
an icon beside it. The slot `item` replaces an entry for a band of short facts
rather than numbers. `label` names the group for screen readers.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitStatBand-dark.png">
  <img alt="BaseKitStatBand" src="docs/media/BaseKitStatBand-light.png">
</picture>

```vue
<BaseKitStatBand
  label="Where you stand"
  :items="[
    { key: 'todo', label: 'To do', value: 4, hint: 'tasks', to: '/tasks' },
    { key: 'late', label: 'Overdue', value: 1, tone: 'alert', hint: 'do this first' },
  ]"
/>
```

### BaseKitSwipeRow

A row that slides aside and shows what can be done with it. The actions stretch
in behind the finger; distance and speed decide whether it stays open. A long
swipe triggers nothing by itself. One row at most is open. The actions are real
buttons in the tab order, but nobody sees that a row can be swiped, so offer
them in a second, visible place too.

```vue
<BaseKitSwipeRow
  :actions="[
    { key: 'archive', label: 'Archive', icon: 'i-lucide-archive', color: 'primary' },
    { key: 'delete', label: 'Delete', icon: 'i-lucide-trash-2', color: 'error' },
  ]"
  @select="key => run(key, mail)"
>…</BaseKitSwipeRow>
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitSwipeRow-dark.png">
  <img alt="BaseKitSwipeRow" src="docs/media/BaseKitSwipeRow-light.png">
</picture>

### BaseKitCheckButton

The round tick at the front of a list row: shopping lists, task lists,
anything that gets ticked off with one thumb. The target is 44 px square, the
circle inside stays at 28. When it turns checked, the circle gives once and a
ring runs off it, so the tap reads as landed. That plays on every change to
checked — also one arriving over a socket — but never on the first render.

It keeps no state. Bind `checked` to the record, or pair it with
`useDelayedCheck()` below. The fill is `--basekit-check`, by default the
Nuxt UI `success` colour.

```vue
<BaseKitCheckButton :checked="!!task.done_at" @toggle="toggleDone(task)" />
```

### BaseKitStrike

Strikes its text through with a line drawn from the left, line by line on a
title that wraps. Rendered active from the start it is simply struck, so it
replaces `line-through` for rows done yesterday as well.

```vue
<BaseKitStrike :active="!!item.bought_at">{{ item.title }}</BaseKitStrike>
```

### BaseKitCollapse

Folds its content to nothing over a grid row (`1fr` → `0fr`), without
measuring anything in script. Padding and borders of the element around it
stay, so the row's padding belongs inside.

```vue
<BaseKitCollapse :open="!check.isLeaving(item.id)">…</BaseKitCollapse>
```

### useDelayedCheck()

On a phone the finger hides what it hits. A box that flips and a row that
vanishes in the same frame leave open whether the tap hit the right line.
This runs the steps one after another and sends the request only at the end:

```
tap ─► checked ─► struck ─► leaving ─► gone + commit()
0 ms              350 ms    1000 ms    1350 ms
```

A second tap before `gone` takes it all back — nothing has reached the server
yet. `commit` should return the promise of the request and the reload after it.
When it settles the step is dropped: the item has left the list, or the server
said no and the row comes back. Without a promise, `restoreAfter` (6 s) is the
fallback. All times are options; `haptic` buzzes once on Android.

```vue
<script setup lang="ts">
const check = useDelayedCheck<number>()
</script>

<template>
  <li v-for="item in items" v-show="!check.isGone(item.id)" :key="item.id">
    <BaseKitCollapse :open="!check.isLeaving(item.id)">
      <BaseKitCheckButton
        :checked="!!item.done_at || check.isChecked(item.id)"
        @toggle="item.done_at ? reopen(item) : check.toggle(item.id, () => markDone(item))"
      />
      <BaseKitStrike :active="!!item.done_at || check.isStruck(item.id)">{{ item.title }}</BaseKitStrike>
    </BaseKitCollapse>
  </li>
</template>
```

---

## Pickers

### BaseKitRecordPicker

Picks a record across one or several models. The list opens in a modal and
filters by text **and** type. Nothing selected shows a *Select* button;
something selected shows the title (linking to its edit form), a type badge
and a *Change* button.

Model-agnostic — the caller supplies `items`, `v-model` is the option's
`value` or `null`.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitRecordPicker-dark.png">
  <img alt="BaseKitRecordPicker" src="docs/media/BaseKitRecordPicker-light.png">
</picture>

```vue
<BaseKitRecordPicker
  v-model="targetId"
  :items="[{ value: 1, label: 'Imprint', type: 'Page', editHref: '/pages/1' }]"
  title="Link target"
/>
```

### BaseKitIconPicker

A form control for `i-lucide-*` names — display plus picker, no free text.
The trigger shows the chosen icon, a click opens a popover with search and a
grid of curated icons. `modelValue` is the icon name; an empty string means
*no icon*.

Curated on purpose rather than the full Iconify set: that keeps the bundle
small and needs no extra data source. When an icon is missing, the list in the
file grows by one line.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitIconPicker-dark.png">
  <img alt="BaseKitIconPicker" src="docs/media/BaseKitIconPicker-light.png">
</picture>

```vue
<BaseKitIconPicker v-model="icon" />
```

### BaseKitFileUpload

File selection by click or drag and drop. Hands the files up through `select`
and does **not** upload them itself — that stays with the caller, who knows
whether this is an image or a video.

Hand the way of the upload back in through `progress` (0 to 100): a bar runs in
the same place and no further file is taken until it is `undefined` again.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitFileUpload-dark.png">
  <img alt="BaseKitFileUpload" src="docs/media/BaseKitFileUpload-light.png">
</picture>

```vue
<BaseKitFileUpload accept="image/*" :progress="percent" @select="(files) => upload(files[0])" />
```

---

## Navigation

### BaseKitBackLink

The way back from a detail page to its list. Always in the same spot, always
the same wording — and the wording names the *direction*, not the target.

Before that every page solved it differently: sometimes a button above the
heading, sometimes a small link, labelled either with the name of the list or
with *Back*. Anyone moving between two areas had to find the way back anew
each time. `label` overrides it where the way back leads to a parent record
rather than a list.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitBackLink-dark.png">
  <img alt="BaseKitBackLink" src="docs/media/BaseKitBackLink-light.png">
</picture>

```vue
<BaseKitBackLink to="/pages" />
```

### BaseKitViewLink

The way from an edit form to the public view of the same thing — the
counterpart to the context actions that live in the view.

**Only render it when the view exists.** A freshly created record has none,
and a link into nowhere is worse than no link. That is why the `v-if` belongs
at the call site, where it is known whether anything has been saved.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitViewLink-dark.png">
  <img alt="BaseKitViewLink" src="docs/media/BaseKitViewLink-light.png">
</picture>

```vue
<BaseKitViewLink v-if="page.slug" :to="`/${page.slug}`" />
```

### BaseKitScopeBreadcrumb

The breadcrumb of a nested record — customer › project › epic — in which each
level can be swapped for one of its siblings. `UBreadcrumb` only links
upwards; moving sideways to the next project of the same customer then means a
trip to the list and back. Here the chevrons next to a level open its siblings
in place. They are fetched through the level's `siblings` function when the
menu first opens, and kept.

Colour belongs to the caller: `class` on a level and on `marker` reaches the
icon, so an application can tell its levels apart without the package knowing
them. On narrow screens only the last level stays; the `after` slot holds
status, a star, whatever belongs to the record.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitScopeBreadcrumb-dark.png">
  <img alt="BaseKitScopeBreadcrumb" src="docs/media/BaseKitScopeBreadcrumb-light.png">
</picture>

```vue
<BaseKitScopeBreadcrumb
  :marker="{ icon: 'i-lucide-flag', class: 'text-secondary' }"
  :levels="[
    { key: customer.id, label: customer.name, to: `/customers/${customer.id}`, kind: 'customer',
      siblings: () => $fetch('/api/customers').then(r => r.map(c => ({ key: c.id, label: c.name, to: `/customers/${c.id}` }))) },
    { key: project.id, label: project.name, prefix: '007', to: `/projects/${project.id}`, kind: 'project' },
  ]"
>
  <template #after><UBadge label="Active" color="success" variant="subtle" /></template>
</BaseKitScopeBreadcrumb>
```

### BaseKitTabBar

The row of tabs along the bottom edge of a phone screen. On a phone the menu
hides behind a button in the top corner, the one place a thumb does not reach;
the tab bar puts the few destinations people move between where the thumb
already is.

Three to five entries. An item without `to` renders as a button and reports
`select` — that is the "More" tab that opens the full menu. Which tab is active
is the caller's call, and so is the position: as the last child of a
full-height flex column, or `fixed inset-x-0 bottom-0` in a scrolling document.
The bar clears the iPhone home indicator via `env(safe-area-inset-bottom)`,
which needs `viewport-fit=cover` in the page's viewport meta.

```vue
<BaseKitTabBar
  class="lg:hidden"
  :items="[
    { key: 'home', label: 'Home', icon: 'i-lucide-house', to: '/', active: route.path === '/' },
    { key: 'inbox', label: 'Inbox', icon: 'i-lucide-inbox', to: '/inbox', badge: 2 },
    { key: 'more', label: 'More', icon: 'i-lucide-menu' },
  ]"
  @select="key => key === 'more' && (menuOpen = true)"
/>
```

### BaseKitPullToRefresh

Pull down at the top of a scroll container to reload. A page whose content
scrolls inside a container — a dashboard panel, a native WebView — never gets
the browser's own gesture, so this one supplies it. It only engages while the
container sits at the very top and the finger moves down; every other touch
passes through. `refresh` may return a promise, the spinner runs until it
settles. Past the threshold it gives way ever harder. Without touch input it is
inert.

```vue
<div ref="scroller" class="overflow-y-auto">
  <BaseKitPullToRefresh :target="scroller" :refresh="reload" />
  …
</div>
```

---

## Confirmation

### BaseKitConfirmModal

A themed replacement for `window.confirm`, driven by the `basekit:confirm`
store. Mount exactly one instance per layout — it answers every question.
The page behind it is dimmed and out of focus (`--basekit-stage`,
`--basekit-stage-blur`); other modals get the same ground with
`:ui="{ overlay: 'basekit-stage' }"`. Destructive actions get a red confirm button; closing without a click (Escape,
backdrop) counts as cancel.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitConfirmModal-dark.png">
  <img alt="BaseKitConfirmModal" src="docs/media/BaseKitConfirmModal-light.png">
</picture>

```vue
<!-- once, in app.vue or the layout -->
<BaseKitConfirmModal />
```

```ts
const confirm = useConfirm()
if (!(await confirm({ description: 'This cannot be undone.', color: 'error' }))) return
```

---

## Text

### BaseKitMarkdownEditor

A WYSIWYG editor whose `v-model` is a **Markdown string**.

Tiptap works in HTML internally; the bridge to Markdown runs through two
established libraries rather than a Tiptap Markdown plugin, which survives
version bumps better: markdown-it on the way in, turndown on the way out. The
editor is created `onMounted` because ProseMirror needs a DOM — SSR-safe.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitMarkdownEditor-dark.png">
  <img alt="BaseKitMarkdownEditor" src="docs/media/BaseKitMarkdownEditor-light.png">
</picture>

```vue
<BaseKitMarkdownEditor v-model="body" />
```

### BaseKitTextDiff

Shows how a text changed, word by word, in one flow: removed words struck
through, added words marked, line breaks kept. `<del>` and `<ins>` carry the
meaning, so a screen reader announces the changes without a legend. The
comparison lives in `app/utils/word-diff.ts` (`wordDiff`) for callers that
need the parts themselves.

```vue
<BaseKitTextDiff :before="snapshot.title" :after="current.title" />
```

---

## Charts

They read their colours from `--basekit-chart-1` … `-5`. The set is
validated as a set — lightness band, chroma, neighbour distance, colour vision
deficiency included. Override it as a set, not one by one.

### BaseKitChartFigure

The frame around a chart: card, title, legend, and the switch to the table
view.

That switch is not a nicety. A chart encodes values through colour and length;
anyone who gets nothing out of that — colour vision deficiency, a screen
reader, a printout — needs the same numbers in readable form. So every card
brings its table along, and the switch is visible rather than buried in a menu.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitChartFigure-dark.png">
  <img alt="BaseKitChartFigure" src="docs/media/BaseKitChartFigure-light.png">
</picture>

```vue
<BaseKitChartFigure title="Traffic by source" subtitle="Last 30 days">
  <BaseKitChartBars :items="items" />
  <template #table><MyTable :items="items" /></template>
</BaseKitChartFigure>
```

### BaseKitChartBars

Horizontal bars for nominal categories — roles, types, sources.

Horizontal because the labels are names, and names under a vertical column
would have to be tilted. All bars share **one** colour: the categories have no
inherent order, and a gradient by size would tell the length a second time
instead of adding information. New values move the bars, and rows that overtake
each other change places.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitChartBars-dark.png">
  <img alt="BaseKitChartBars" src="docs/media/BaseKitChartBars-light.png">
</picture>

```vue
<BaseKitChartBars :items="[{ key: 'search', label: 'Search', value: 4821 }]" :limit="6" />
```

### BaseKitChartLegend

The identity key for a chart that carries more than one series.

Colour alone is not an identity channel — not under a colour vision
deficiency, not in print, not on a screen in daylight. A chart that names its
series by hue and nothing else hands part of its readers a picture they cannot
decode. One series needs no legend: the title already says what is plotted.

The colours come from the item order, exactly as the charts assign them. Pass
the same list in the same order and the two agree without either knowing about
the other.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitChartLegend-dark.png">
  <img alt="BaseKitChartLegend" src="docs/media/BaseKitChartLegend-light.png">
</picture>

```vue
<BaseKitChartFigure title="Hours per week">
  <BaseKitChartColumns :categories="categories" :series="series" />
  <template #footer>
    <BaseKitChartLegend :items="series.map(s => ({ key: s.key, label: s.label }))" />
  </template>
</BaseKitChartFigure>
```

### BaseKitChartColumns

Stacked columns over a time axis — what accrued per day.

Stacked rather than several lines because the question is share of the whole,
not the course of individual series. Columns rather than an area because daily
values are counted events, not a continuous quantity: an area would
interpolate between two days and claim something half-happened at midnight.
Five series at most.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitChartColumns-dark.png">
  <img alt="BaseKitChartColumns" src="docs/media/BaseKitChartColumns-light.png">
</picture>

```vue
<BaseKitChartColumns
  :categories="['Mon', 'Tue', 'Wed']"
  :series="[{ key: 'new', label: 'New', points: [42, 55, 61] }]"
/>
```

### BaseKitChartDonut

Part-of-whole for a few classes, with the total in the middle.

Deliberately narrow in scope: a ring answers *roughly how does this split*, not
*which of these two is bigger*. As soon as two segments sit close together, a
bar is the more honest shape. Four segments at most, otherwise the small ones
lose their labels.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitChartDonut-dark.png">
  <img alt="BaseKitChartDonut" src="docs/media/BaseKitChartDonut-light.png">
</picture>

```vue
<BaseKitChartDonut :slices="slices" center-label="Items" />
```

### BaseKitChartMeter

A ratio against a known limit — *this many of that many*.

A meter presupposes that a whole exists. Where none does (bytes without a
quota, a count without a ceiling) the number belongs in a tile instead: a full
bar would otherwise claim a limit had been reached. The bar moves to a new value.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitChartMeter-dark.png">
  <img alt="BaseKitChartMeter" src="docs/media/BaseKitChartMeter-light.png">
</picture>

```vue
<BaseKitChartMeter :value="148" :total="200" label="Storage used" />
```

### BaseKitChartSparkline

A trend under a number — *normal, or did something just break out?*

One series, no axis, no grid: the number beside it says how much, the line says
how it got there. `null` is a gap, not a zero. The last point carries a dot,
because it is the value of the tile. A `threshold` is a dashed line rather than
a colour change; red belongs to states. Put it into the `trend` slot of
`BaseKitStatTile`, which takes a `display` text for values with a unit.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitChartSparkline-dark.png">
  <img alt="BaseKitChartSparkline" src="docs/media/BaseKitChartSparkline-light.png">
</picture>

```vue
<BaseKitStatTile label="CPU temperature" :value="74" display="74 °C">
  <template #trend>
    <BaseKitChartSparkline :points="last24h" :threshold="80" :min="40" :max="90" />
  </template>
</BaseKitStatTile>
```

### BaseKitChartShare

A flat share bar for a table row. The small sibling of `BaseKitChartMeter`:
the figure stands in the cell already, so the bar comes without one. The whole
is a real one or the largest value of the column — the same for every row. An
optional `rest` sits behind the value in the muted colour: context, not alarm.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitChartShare-dark.png">
  <img alt="BaseKitChartShare" src="docs/media/BaseKitChartShare-light.png">
</picture>

```vue
<BaseKitChartShare :value="row.onlineDays" :rest="row.offlineDays" :max="row.grantedDays" :label="row.name" />
```

### BaseKitChartStrip

States over time as one strip — *when was what?* Availability, a display
switched on and off, a plan that was current or behind.

States are not series and draw from their own set, `--basekit-state-ok`,
`-warn` and `-error`, validated like the series colours. Time nobody covered is
"no data" and hatched, never grey: not knowing is not the same as off. Every
segment reads out start, end, duration and state; `compact` makes an 8 px
strip without axis for table rows.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitChartStrip-dark.png">
  <img alt="BaseKitChartStrip" src="docs/media/BaseKitChartStrip-light.png">
</picture>

```vue
<BaseKitChartStrip :from="weekAgo" :to="now" :segments="[{ start, end, state: 'error', label: 'offline' }]" />
```

### BaseKitChartColumns: projected, no data, threshold

Since 0.13, `points` may hold `null` for "no data" — a category where every
series is `null` gets a dotted stub and says so in the tooltip. `projected`
lists indices drawn as outlined forecasts, `threshold` adds a dashed line
that is part of the scale, and `formatValue` formats axis and tooltip (bytes,
durations, money).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/BaseKitChartColumns-projected-dark.png">
  <img alt="BaseKitChartColumns with a projected column" src="docs/media/BaseKitChartColumns-projected-light.png">
</picture>

```vue
<BaseKitChartColumns :categories="months" :series="series" :projected="[5]" :threshold="400" />
```

---

## Regenerating

The screenshots come from `playground/`, a small Nuxt app that pulls the layer
in the way a consumer would. Every block there carries a `data-shot` with the
component name; the script picks those up and shoots each one twice, light and
dark.

```bash
cd playground
npm install
npm run dev          # leave running

# in a second shell, from the repository root
python3 scripts/shots.py http://localhost:3000
```

Adding a component means adding a block in `playground/app/pages/index.vue` —
the script needs no edit. Components that show nothing but a button while
closed are listed in `OPENED` at the top of the script; those get clicked open
before the shot.