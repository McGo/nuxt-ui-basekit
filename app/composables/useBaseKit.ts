import { computed, inject, type ComputedRef, type InjectionKey } from 'vue'

/**
 * The only wire between the BaseKit components and the application using them.
 *
 * The components are meant to run in any Nuxt project. That rules out calling
 * `vue-i18n` and it rules out knowing translation keys: `t('common.search')`
 * exists only in the one application that carries that key, and a package
 * which presupposes such keys is not a package.
 *
 * Instead the application hands language and labels in once, from a plugin
 * that pulls the values out of its own source:
 *
 *   // plugins/basekit.ts
 *   export default defineNuxtPlugin((nuxtApp) => {
 *     const config = computed(() => ({
 *       locale: 'de-DE',
 *       labels: { ...BASEKIT_DEFAULTS.labels, search: 'Suchen', cancel: 'Abbrechen' },
 *     }))
 *     nuxtApp.vueApp.provide(baseKitKey, config)
 *   })
 *
 * Provide nothing and the defaults below apply. One thing worth knowing when
 * the values come from an i18n library: `useI18n()` requires a component setup
 * context and throws inside a plugin. Take the instance from `nuxtApp.$i18n`,
 * and only when the `computed` is read.
 *
 * Over `provide`/`inject` rather than `useNuxtApp()`: that way the components
 * also run in a Vitest mount without a Nuxt context, and two requests share
 * nothing under SSR.
 *
 * Individual labels stay overridable as props — what follows only decides what
 * comes out when nothing is passed.
 */
export interface BaseKitLabels {
  /** Search field above lists and pickers. */
  search: string
  /** Filter entry for "no restriction". */
  all: string
  select: string
  change: string
  edit: string
  cancel: string
  /** Accessible name of the cross in `BaseKitExpandCard`. */
  close: string
  /** Accessible name of the cross in `BaseKitSearchExpand`. */
  clear: string
  confirm: string
  /**
   * Fallback label for the action in `BaseKitPageBar` — the common case is
   * saving, so that is what it says until a page names its own.
   */
  save: string
  /** `BaseKitActionButton` once the action went through. */
  saved: string
  /** `BaseKitHoldButton`: the label when the caller gives none. */
  hold: string
  /** `BaseKitHoldButton` after a bare click, from a screen reader for example. */
  holdAgain: string
  /** `BaseKitThemeToggle`: what a click does. */
  themeDark: string
  themeLight: string
  /** Heading of the confirmation when the caller passes none. */
  confirmTitle: string
  /** Body of the confirmation when the caller passes none. */
  confirmBody: string
  /** Empty list — nothing exists yet. */
  empty: string
  /**
   * The selection bar above a selectable table: how many rows are picked.
   *
   * A function, like `paginationRange` — the caller's i18n does the counting
   * and the plural, not a string replacement in here.
   */
  selectedCount: (n: number) => string
  /** Dropping the selection again. */
  clearSelection: string
  /** Accessible name of the header checkbox that picks every visible row. */
  selectAllShown: string
  /** Accessible name of a row's checkbox. */
  selectRow: string
  /** Empty list — the search ran and found nothing. */
  noResults: string
  noResultsHint: string
  back: string
  view: string
  upload: string
  perPage: string
  iconChoose: string
  iconEmpty: string
  /** Clearing the choice — the empty option in the icon picker. */
  iconClear: string
  chartAsTable: string
  chartAsChart: string
  /** A column or point that is a forecast, not a count (`BaseKitChartColumns`). */
  chartProjected: string
  /** No data for this stretch — distinct from zero. */
  chartNoData: string
  /** Accessible summary of `BaseKitChartSparkline`. */
  chartLast: string
  chartMin: string
  chartMax: string
  /** State names of `BaseKitChartStrip`. */
  chartStates: { ok: string, warn: string, error: string, none: string }
  /** Accessible name of the draggable edge between two panes. */
  resize: string
  /** `BaseKitSortable`: accessible name of the grip of a row. */
  reorder: (name: string) => string
  /** `BaseKitSortable`: read out after a row has moved. */
  reordered: (move: { name: string, position: number, total: number }) => string
  /** `BaseKitCheckButton` while unchecked — what a tap does. */
  check: string
  /** `BaseKitCheckButton` while checked. */
  uncheck: string
  /** Accessible name of the section row in `BaseKitSectionTabs`. */
  sections: string
  /** `BaseKitTabRow`: the menu with the tabs that do not fit. */
  more: string
  /**
   * `BaseKitScopeBreadcrumb`: the button next to a level that lists its
   * siblings. Gets the kind of the level ("customer") when the caller names
   * one, otherwise its label.
   */
  scopeSwitch: (name: string) => string
  /** A list that is still on its way. */
  loading: string
  /** `BaseKitDigest`: a newer version of the text is being written. */
  updating: string
  /** "1–25 of 300" — a function, because the numbers sit inside the sentence. */
  paginationRange: (range: { from: number, to: number, total: number }) => string
  /**
   * Toolbar of the Markdown editor. Its own group, because the terms occur
   * nowhere else and the top level would otherwise be half made of them.
   */
  markdown: {
    bold: string
    italic: string
    h2: string
    h3: string
    bullet: string
    ordered: string
    quote: string
    code: string
    link: string
    /** Prompt shown when setting a link. */
    linkPrompt: string
  }
  /** `BaseKitOptionList` — choices with a stored key and a shown label. */
  optionList: {
    add: string
    remove: string
    /** @deprecated Unused since 0.15.0, rows are dragged. */
    moveUp?: string
    /** @deprecated Unused since 0.15.0, rows are dragged. */
    moveDown?: string
    /** Column heading / placeholder of the stored key. */
    value: string
    /** Column heading / placeholder of the shown label. */
    label: string
    empty: string
  }
}

export interface BaseKitConfig {
  /**
   * BCP-47 tag for `Intl` — drives thousands separators, percentages and date
   * formats in the charts.
   */
  locale: string
  labels: BaseKitLabels
}

/**
 * Defaults: English. The package cannot know what language the application
 * runs in, and English is the one that shuts out the fewest readers. Anything
 * else is handed in through the plugin above.
 */
export const BASEKIT_DEFAULTS: BaseKitConfig = {
  locale: 'en-US',
  labels: {
    search: 'Search',
    all: 'All',
    select: 'Select',
    change: 'Change',
    edit: 'Edit',
    cancel: 'Cancel',
    close: 'Close',
    clear: 'Clear',
    confirm: 'Confirm',
    save: 'Save',
    saved: 'Saved',
    hold: 'Hold to confirm',
    holdAgain: 'Press again to confirm',
    themeDark: 'Switch to dark mode',
    themeLight: 'Switch to light mode',
    confirmTitle: 'Are you sure?',
    confirmBody: 'This action cannot be undone.',
    empty: 'Nothing here yet',
    selectedCount: (n: number) => `${n} selected`,
    clearSelection: 'Clear selection',
    selectAllShown: 'Select all shown',
    selectRow: 'Select row',
    noResults: 'No matches',
    noResultsHint: 'Try a different spelling or fewer filters.',
    back: 'Back to overview',
    view: 'View',
    upload: 'Choose file',
    perPage: 'per page',
    iconChoose: 'Choose icon',
    iconEmpty: 'No icon found',
    iconClear: 'No icon',
    chartAsTable: 'As table',
    chartAsChart: 'As chart',
    chartProjected: 'projected',
    chartNoData: 'No data',
    chartLast: 'Last',
    chartMin: 'Lowest',
    chartMax: 'Highest',
    chartStates: { ok: 'OK', warn: 'Restricted', error: 'Down', none: 'No data' },
    resize: 'Resize panel',
    reorder: name => `Move ${name}`.trim(),
    reordered: ({ name, position, total }) => `${name}: ${position} of ${total}`,
    check: 'Mark as done',
    uncheck: 'Mark as not done',
    sections: 'Sections',
    more: 'More',
    scopeSwitch: name => `Switch ${name}`,
    loading: 'Loading…',
    updating: 'Updating…',
    paginationRange: ({ from, to, total }) => `${from}–${to} of ${total}`,
    markdown: {
      bold: 'Bold',
      italic: 'Italic',
      h2: 'Heading 2',
      h3: 'Heading 3',
      bullet: 'Bullet list',
      ordered: 'Numbered list',
      quote: 'Quote',
      code: 'Code',
      link: 'Link',
      linkPrompt: 'Link URL',
    },
    optionList: {
      add: 'Add option',
      remove: 'Remove option',
      moveUp: 'Move up',
      moveDown: 'Move down',
      value: 'Key',
      label: 'Label',
      empty: 'No options yet.',
    },
  },
}

export const baseKitKey: InjectionKey<ComputedRef<BaseKitConfig>> = Symbol('basekit')

/**
 * Configuration for a BaseKit component. With nothing provided the defaults
 * apply — the component then renders in English instead of showing empty
 * labels.
 */
export function useBaseKit(): ComputedRef<BaseKitConfig> {
  const provided = inject(baseKitKey, null)
  return provided ?? computed(() => BASEKIT_DEFAULTS)
}

/** Short form for the common case of only needing the labels. */
export function useBaseKitLabels(): ComputedRef<BaseKitLabels> {
  const config = useBaseKit()
  return computed(() => config.value.labels)
}
