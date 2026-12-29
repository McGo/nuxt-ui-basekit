<script setup lang="ts">
/**
 * Every component on one page — the source of the screenshots in COMPONENTS.md.
 *
 * Each block carries a `data-shot` with the component name. `scripts/shots.py`
 * looks for exactly that and shoots every block on its own, light and dark.
 * Adding a component means adding a block here; the screenshot follows without
 * further work.
 *
 * The sample data is made up but not arbitrary: it should show what the
 * component is for. A table full of `foo` and `bar` explains nothing to
 * anybody.
 */
import { flyTo } from 'nuxt-ui-basekit/app/utils/fly-to'
import type { BaseKitDataColumn } from 'nuxt-ui-basekit/app/components/BaseKitDataTable.vue'

const foldOpen = ref(true)
const swap = ref<'text' | 'form'>('text')
const done = ref(false)
const copied = ref(false)
const playing = ref(false)
const articlePending = ref(true)
const projects = ref(['Old brochure', 'Summer draft', 'Test import'])
const swipeActions = [
  { key: 'archive', label: 'Archive', icon: 'i-lucide-archive', color: 'primary' as const },
  { key: 'delete', label: 'Delete', icon: 'i-lucide-trash-2', color: 'error' as const },
]
const inbox = ref([
  { id: 1, title: 'Team offsite', text: 'Dates are locked in', icon: 'i-lucide-message-square', open: false },
  { id: 2, title: 'Invoice ready', text: 'Due at the end of the month', icon: 'i-lucide-file-text', open: true },
  { id: 3, title: 'New playlist', text: '18 songs for the edit', icon: 'i-lucide-music', open: false },
])
const colorMode = useColorMode()
const dark = computed({
  get: () => colorMode.value === 'dark',
  set: (on) => { colorMode.preference = on ? 'dark' : 'light' },
})
const total = ref(1248)
const layout = ref('two')
const uploaded = ref<number>()
async function fakeFile(): Promise<void> {
  await fakeUpload((p) => { uploaded.value = p })
  uploaded.value = 100
  await wait(400)
  uploaded.value = undefined
}
const quarter = ref(0)
const quarters = [
  { pages: 148, used: 62, bars: [['Search', 4821], ['Direct', 3104], ['Links', 1260]] },
  { pages: 1204, used: 171, bars: [['Search', 2210], ['Direct', 3980], ['Links', 3015]] },
] as const
const figures = computed(() => quarters[quarter.value]!)
const barPending = ref(false)
const barFeedback = ref<string | null>('Saved a moment ago')
async function barSave(): Promise<void> {
  barFeedback.value = null
  barPending.value = true
  await wait(900)
  barPending.value = false
  barFeedback.value = 'Saved'
}
const revealed = ref(0)
const settled = ref(0)
const query = ref('')
const crewFaces = ['Anna Berg', 'Ben Olsen', 'Carla Ruiz', 'Deniz Kaya', 'Emil Holm', 'Frida Lund', 'Gero Voss'].map(name => ({ key: name, name }))
async function fakeUpload(report: (percent: number) => void): Promise<void> {
  await wait(500)
  for (const p of [8, 21, 38, 52, 70, 86, 97]) { report(p); await wait(280) }
}
const parcel = useTemplateRef<HTMLElement>('parcel')
const cart = useTemplateRef<HTMLElement>('cart')
const inCart = ref(0)
async function toCart(): Promise<void> {
  await flyTo(parcel.value!, cart.value!)
  inCart.value++
}
// The server that sometimes says no
const post = ref({ liked: false, likes: 128 })
const failing = ref(false)
const { value: liked, set: setLiked } = useOptimistic(() => post.value.liked)
const likes = computed(() => post.value.likes + Number(liked.value) - Number(post.value.liked))
async function sendLike(next: boolean): Promise<void> {
  await wait(1200)
  if (failing.value) throw new Error('offline')
  post.value = { liked: next, likes: post.value.likes + (next ? 1 : -1) }
}
const toast = useToast()
function toggleLike(): void {
  const next = !liked.value
  setLiked(next, () => sendLike(next)).catch(() => toast.add({ title: 'That did not go through', color: 'error' }))
}
const milk = ref(false)
const folded = ref(true)
const paneWidth = ref(260)
const tabBar = ref('home')
const scroller = useTemplateRef<HTMLElement>('scroller')
const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))
const steps = ref(['New', 'In progress', 'To review', 'Done'].map(name => ({ id: name, name })))
const people = ref(['Anna', 'Ben', 'Carla', 'Deniz', 'Emil', 'Frida'])
const onlyShort = ref(false)
const crew = computed(() => onlyShort.value ? people.value.filter(p => p.length < 5) : people.value)

const icon = ref('i-lucide-book-open')
const record = ref<number | null>(2)
const markdown = ref('Ships **twice a week**. See the [changelog](https://example.com) for details.')
const tab = ref('overview')
const options = ref([
  { value: 'active', label: 'Active member' },
  { value: 'passive', label: 'Passive member' },
])

const columns: BaseKitDataColumn[] = [
  { key: 'title', label: 'Page', sortable: true },
  { key: 'section', label: 'Section', sortable: true },
  { key: 'views', label: 'Views', sortable: true, align: 'right' },
]

const rows = [
  { id: 1, title: 'Imprint', section: 'Legal', views: 1284 },
  { id: 2, title: 'Opening hours', section: 'Visit', views: 8931 },
  { id: 3, title: 'Membership', section: 'Join', views: 4417 },
  { id: 4, title: 'Privacy', section: 'Legal', views: 963 },
]

const recordItems = [
  { value: 1, label: 'Imprint', type: 'Page', hint: 'Page/imprint', editHref: '/pages/1' },
  { value: 2, label: 'Opening hours', type: 'Page', hint: 'Page/hours', editHref: '/pages/2' },
  { value: 3, label: 'Join', type: 'Section', hint: 'Section/join', editHref: '/sections/3' },
]

// BaseKitSectionTabs: a customer record with sections and sub-sections.
const sections = [
  { key: 'overview', label: 'Overview', icon: 'i-lucide-layout-dashboard', children: [{ key: 'overview', label: 'Overview' }] },
  {
    key: 'work', label: 'Work & time', icon: 'i-lucide-list-checks', children: [
      { key: 'tasks', label: 'Tasks', badge: 4 },
      { key: 'time', label: 'Time' },
    ],
  },
  { key: 'communication', label: 'Communication', icon: 'i-lucide-messages-square', children: [{ key: 'notes', label: 'Notes' }, { key: 'mail', label: 'Mail' }] },
  { key: 'documents', label: 'Documents', icon: 'i-lucide-file-text', children: [{ key: 'documents', label: 'Documents' }] },
  { key: 'finance', label: 'Finance', icon: 'i-lucide-receipt', children: [{ key: 'invoices', label: 'Invoices' }, { key: 'costs', label: 'Costs' }] },
]

// BaseKitTabRow: more areas than fit, at three widths.
const area = ref('people')
const areas = [
  { key: 'trips', label: 'Trips and dates', icon: 'i-lucide-plane' },
  { key: 'projects', label: 'Projects', icon: 'i-lucide-hammer', badge: 3 },
  { key: 'people', label: 'People', icon: 'i-lucide-users' },
  { key: 'contracts', label: 'Contracts', icon: 'i-lucide-file-text' },
  { key: 'products', label: 'Products', icon: 'i-lucide-package' },
  { key: 'letters', label: 'Correspondence', icon: 'i-lucide-mail-open', badge: 12 },
  { key: 'sponsors', label: 'Sponsors', icon: 'i-lucide-handshake' },
  { key: 'partners', label: 'Partners', icon: 'i-lucide-building-2' },
]

// The section tabs read the address. Open a section with sub-sections, so the
// screenshot shows both rows.
const route = useRoute()
const router = useRouter()
onMounted(() => {
  if (!route.query.section) router.replace({ query: { section: 'work', sub: 'tasks' } })
})

// BaseKitScopeBreadcrumb: customer › project › epic, siblings on demand.
const scope = [
  {
    key: 'acme', label: 'Harbour Books Ltd', to: '/', kind: 'customer', icon: 'i-lucide-building-2',
    siblings: () => [
      { key: 'acme', label: 'Harbour Books Ltd', to: '/', icon: 'i-lucide-building-2' },
      { key: 'mill', label: 'Old Mill Bakery', to: '/', icon: 'i-lucide-building-2' },
      { key: 'fern', label: 'Fern & Stone Gardens', to: '/', icon: 'i-lucide-building-2' },
    ],
  },
  {
    key: 'shop', label: 'Online shop', prefix: '007', to: '/', kind: 'project', icon: 'i-lucide-folder-kanban',
    siblings: () => [
      { key: 'shop', label: '007 Online shop', to: '/' },
      { key: 'pos', label: '008 Till system', to: '/' },
    ],
  },
  { key: 'checkout', label: 'Checkout', to: '/', kind: 'epic', siblings: () => [{ key: 'checkout', label: 'Checkout', to: '/' }, { key: 'import', label: 'Product import', to: '/' }] },
]

const tabs = [
  { key: 'overview', label: 'Overview', icon: 'i-lucide-layout-dashboard' },
  { key: 'members', label: 'Members', icon: 'i-lucide-users' },
  { key: 'billing', label: 'Billing', icon: 'i-lucide-receipt' },
]

const barItems = [
  { key: 'search', label: 'Search', value: 4821 },
  { key: 'direct', label: 'Direct', value: 3140 },
  { key: 'social', label: 'Social', value: 1755 },
  { key: 'mail', label: 'Newsletter', value: 902 },
  { key: 'ref', label: 'Referral', value: 388 },
]

const categories = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// 0.13: Sparkline, Share, Strip, Columns with projected/no data/threshold
const sparkPoints = [61, 62, 64, 63, 66, 65, 68, null, 71, 69, 72, 74]
const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']
const monthSeries = [{ key: 'days', label: 'Player days', points: [310, 340, null, 362, 371, 390] }]
const stripFrom = '2026-11-01T00:00:00Z'
const stripTo = '2026-11-08T00:00:00Z'
const stripSegments = [
  { start: '2026-11-01T00:00:00Z', end: '2026-11-03T02:00:00Z', state: 'ok' as const },
  { start: '2026-11-03T02:00:00Z', end: '2026-11-03T07:30:00Z', state: 'error' as const, label: 'offline' },
  { start: '2026-11-03T07:30:00Z', end: '2026-11-05T00:00:00Z', state: 'ok' as const },
  { start: '2026-11-05T00:00:00Z', end: '2026-11-05T09:00:00Z', state: 'warn' as const, label: 'storage full' },
  { start: '2026-11-05T09:00:00Z', end: '2026-11-06T12:00:00Z', state: 'ok' as const },
  { start: '2026-11-07T00:00:00Z', end: '2026-11-08T00:00:00Z', state: 'ok' as const },
]
const series = [
  { key: 'new', label: 'New', points: [42, 55, 61, 48, 72, 30, 25] },
  { key: 'returning', label: 'Returning', points: [28, 31, 40, 37, 45, 22, 18] },
]

const slices = [
  { key: 'pages', label: 'Pages', value: 148 },
  { key: 'posts', label: 'Posts', value: 92 },
  { key: 'files', label: 'Files', value: 61 },
  { key: 'forms', label: 'Forms', value: 24 },
]

const confirm = useConfirm()
async function askSomething(): Promise<void> {
  await confirm({
    description: 'The page and all of its revisions will be removed.',
    color: 'error',
    confirmLabel: 'Delete page',
  })
}
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-10 p-10">
    <div data-shot="BaseKitPageBar" class="shot">
      <BaseKitPageBar title="Administrator" :pending="barPending" :feedback="barFeedback" @action="barSave">
        <template #actions>
          <BaseKitBackLink to="/roles" />
        </template>
      </BaseKitPageBar>
      <div class="space-y-3 pt-4 text-sm text-muted">
        <p>A long form scrolls underneath — the bar and its answer stay put.</p>
        <p>Title on the left, actions and Save on the right, every time.</p>
        <p>Without an <code>@action</code> listener the button is left out — a
          list that only lists has no Save to show.</p>
      </div>
    </div>

    <div data-shot="BaseKitNextStep" class="shot">
      <BaseKitNextStep
        title="In progress"
        description="It is your turn."
        :points="[
          { key: 'estimate', label: 'Estimate is missing', hint: 'required in this step', action: 'Add' },
          { key: 'block', label: 'Blocked by ACME-12', hint: 'New price list', tone: 'warn', to: '/' },
        ]"
      >
        <template #actions>
          <UButton color="neutral" variant="ghost">Reject</UButton>
          <UButton trailing-icon="i-lucide-arrow-right">To review</UButton>
        </template>
      </BaseKitNextStep>
    </div>

    <div data-shot="BaseKitDigest" class="shot">
      <BaseKitDigest
        label="Status"
        source="Written by AI · 2 minutes ago"
        text="In review with Anna since yesterday. The migration is done; what is missing is the sign-off for the new price list, which blocks the release on Friday."
      />
    </div>

    <div data-shot="BaseKitReveal" class="shot grid grid-cols-3 gap-4">
      <BaseKitReveal v-for="n in 3" :key="n" :index="n - 1">
        <div class="rounded-lg border border-default p-4 text-sm text-muted">Block {{ n }}</div>
      </BaseKitReveal>
    </div>

    <div data-shot="BaseKitCard" class="shot grid gap-4 sm:grid-cols-2">
      <BaseKitCard title="Outline" description="The default, for things side by side." icon="i-lucide-square" />
      <BaseKitCard variant="raised" title="Raised" description="The one that matters most." icon="i-lucide-layers" to="/" />
      <BaseKitCard variant="quiet" title="Quiet" description="Context that may be skipped." icon="i-lucide-info" to="/" />
      <BaseKitCard variant="edge" tone="warn" title="Edge" description="Something with a state." icon="i-lucide-triangle-alert" to="/">
        <template #actions><UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-x" aria-label="Dismiss" /></template>
      </BaseKitCard>
    </div>

    <div data-shot="BaseKitRecordCard" class="shot grid gap-4 sm:grid-cols-3">
      <BaseKitRecordCard id="ACME-12" title="New price list for spring" status="Doing" tone="accent" live :progress="60" to="/">
        <template #footer><span class="flex justify-between"><span>price-bot</span><span>2 min ago</span></span></template>
      </BaseKitRecordCard>
      <BaseKitRecordCard id="ACME-14" title="Sign-off is missing" status="Blocked" tone="warn" variant="edge" to="/">
        <template #footer><span class="flex justify-between"><span>Anna</span><span>yesterday</span></span></template>
      </BaseKitRecordCard>
      <BaseKitRecordCard id="ACME-9" title="Move the mail server" status="Done" tone="ok" muted to="/">
        <template #footer><span class="flex justify-between"><span>Ben</span><span>last week</span></span></template>
      </BaseKitRecordCard>
    </div>

    <div data-shot="BaseKitFoldCard" class="shot space-y-3">
      <BaseKitFoldCard v-model:open="foldOpen" title="Rights" summary="3 of 40" icon="i-lucide-key-round">
        <p class="text-sm text-muted">Read records, add comments, upload files.</p>
      </BaseKitFoldCard>
      <BaseKitFoldCard title="Metadata" summary="12 entries" variant="quiet" icon="i-lucide-database">
        <p class="text-sm text-muted">…</p>
      </BaseKitFoldCard>
    </div>

    <div data-shot="BaseKitFlow" class="shot space-y-4">
      <div class="flex items-center gap-2">
        <UButton size="sm" color="neutral" variant="outline" @click="people = [...people].reverse()">Reverse</UButton>
        <UButton size="sm" color="neutral" variant="outline" @click="onlyShort = !onlyShort">{{ onlyShort ? 'All' : 'Short names only' }}</UButton>
        <span class="ms-auto text-sm text-muted"><BaseKitNumber :value="crew.length" /> people</span>
      </div>
      <BaseKitFlow tag="ul" class="grid grid-cols-3 gap-3">
        <li v-for="p in crew" :key="p" class="rounded-lg border border-default px-4 py-3 text-sm">{{ p }}</li>
      </BaseKitFlow>
    </div>

    <div data-shot="BaseKitSortable" class="shot">
      <BaseKitSortable :items="steps" :label="s => s.name" class="divide-y divide-default rounded-lg border border-default" @reorder="steps = $event">
        <template #default="{ item }">
          <p class="py-2.5 text-sm">{{ item.name }}</p>
        </template>
      </BaseKitSortable>
    </div>

    <div data-shot="BaseKitSwap" class="shot space-y-3">
      <UButton size="sm" color="neutral" variant="outline" @click="swap = swap === 'text' ? 'form' : 'text'">{{ swap === 'text' ? 'Edit' : 'Close' }}</UButton>
      <BaseKitSwap :id="swap">
        <p v-if="swap === 'text'" class="text-sm text-muted">Ships twice a week.</p>
        <UTextarea v-else :rows="5" class="w-full" model-value="Ships twice a week." />
      </BaseKitSwap>
      <p class="text-sm">Whatever stands below slides along.</p>
    </div>

    <div data-shot="BaseKitDoneMark" class="shot flex items-center gap-3">
      <BaseKitDoneMark :done="done" />
      <UButton size="sm" color="neutral" variant="outline" @click="done = !done">{{ done ? 'Reopen' : 'Finish' }}</UButton>
    </div>

    <div data-shot="BaseKitIconSwap" class="shot flex items-center gap-3">
      <UButton color="neutral" variant="outline" :aria-label="copied ? 'Copied' : 'Copy'" @click="copied = !copied">
        <BaseKitIconSwap :name="copied ? 'i-lucide-check' : 'i-lucide-copy'" />
      </UButton>
      <UButton color="neutral" variant="outline" :aria-label="playing ? 'Pause' : 'Play'" @click="playing = !playing">
        <BaseKitIconSwap :name="playing ? 'i-lucide-pause' : 'i-lucide-play'" />
      </UButton>
    </div>

    <div data-shot="BaseKitActionButton" class="shot flex items-center gap-3">
      <BaseKitActionButton color="neutral" :action="() => wait(80)" />
      <BaseKitActionButton :action="() => wait(1200)" label="Send" done-label="Sent" icon="i-lucide-send" />
      <span class="text-sm text-muted">The first answers at once, the second takes a second.</span>
    </div>

    <div data-shot="BaseKitHoldButton" class="shot flex items-center gap-3">
      <BaseKitHoldButton label="Hold to delete" icon="i-lucide-trash-2" :disabled="!projects.length" @confirm="projects.shift()" />
      <span class="text-sm text-muted">{{ projects.length ? `Next: ${projects[0]}` : 'Nothing left to delete' }}</span>
    </div>

    <div data-shot="BaseKitThemeToggle" class="shot flex items-center gap-3">
      <ClientOnly><BaseKitThemeToggle v-model:dark="dark" variant="outline" /></ClientOnly>
      <span class="text-sm text-muted">The new theme spreads out from the button.</span>
    </div>

    <div data-shot="BaseKitSwipeRow" class="shot">
      <BaseKitFlow tag="ul" class="divide-y divide-default overflow-hidden rounded-lg border border-default">
        <li v-for="m in inbox" :key="m.id">
          <BaseKitSwipeRow v-model:open="m.open" :actions="swipeActions" @select="inbox = inbox.filter(i => i.id !== m.id)">
            <div class="flex items-center gap-3 px-4 py-3">
              <UIcon :name="m.icon" class="size-5 text-muted" />
              <div><p class="text-sm font-medium">{{ m.title }}</p><p class="text-xs text-muted">{{ m.text }}</p></div>
            </div>
          </BaseKitSwipeRow>
        </li>
      </BaseKitFlow>
    </div>

    <div data-shot="BaseKitExpandCard" class="shot grid grid-cols-2 gap-4">
      <BaseKitExpandCard v-for="brief in [{ t: 'Project brief', c: 'from-orange-300 to-orange-600' }, { t: 'Venue', c: 'from-sky-300 to-indigo-600' }]" :key="brief.t" :title="brief.t">
        <template #card>
          <div class="p-5"><h3 class="font-semibold text-highlighted">{{ brief.t }}</h3><p class="mt-1 text-sm text-muted">Goal, audience and dates.</p></div>
        </template>
        <div class="p-5">
          <h3 class="font-semibold text-highlighted">{{ brief.t }}</h3>
          <p class="mt-1 text-sm text-muted">Goal, audience and dates.</p>
          <div class="my-4 h-44 rounded-md bg-linear-to-br" :class="brief.c" />
          <p class="text-sm text-muted">The spring edition opens in March. Three rooms, one evening, about two hundred guests. Print goes out in the first week of February.</p>
        </div>
      </BaseKitExpandCard>
    </div>

    <div data-shot="BaseKitNumber-roll" class="shot flex items-center gap-4">
      <span class="text-4xl font-semibold"><BaseKitNumber variant="roll" :value="total" /></span>
      <UButton size="sm" color="neutral" variant="outline" @click="total = total > 9000 ? 987 : total * 2 + 409">Next</UButton>
    </div>

    <div data-shot="BaseKitReveal-mask" class="shot space-y-3">
      <UButton size="sm" color="neutral" variant="outline" @click="revealed++">Again</UButton>
      <BaseKitReveal :key="revealed" variant="mask" class="max-w-sm"><div class="h-40 rounded-md bg-linear-to-br from-orange-300 to-orange-600" /></BaseKitReveal>
    </div>

    <div data-shot="BaseKitReveal-settle" class="shot space-y-3">
      <UButton size="sm" color="neutral" variant="outline" @click="settled++">Again</UButton>
      <BaseKitReveal :key="settled" variant="settle" class="max-w-64">
        <div class="rounded-lg border border-default p-3">
          <div class="h-24 rounded-md bg-linear-to-br from-orange-300 to-orange-600" />
          <p class="mt-3 text-sm font-medium">Vanilla whey</p>
          <p class="mt-1 text-sm text-muted">One bag, 900 g, ships tomorrow.</p>
        </div>
      </BaseKitReveal>
    </div>

    <div data-shot="BaseKitProgressButton" class="shot">
      <BaseKitProgressButton label="Upload" icon="i-lucide-arrow-up" done-label="Open file" :action="fakeUpload" @open="toast.add({ title: 'Here the file would open' })" />
    </div>

    <div data-shot="BaseKitSearchExpand" class="shot flex items-center gap-3">
      <BaseKitSearchExpand v-model="query" placeholder="Search pages" />
      <span class="text-sm text-muted">{{ query ? `Looking for “${query}”` : 'What stands beside it moves along.' }}</span>
    </div>

    <div data-shot="BaseKitAvatarStack" class="shot flex items-center gap-3">
      <BaseKitAvatarStack :items="crewFaces" label="Members" />
      <span class="text-sm text-muted">Seven people</span>
    </div>

    <div data-shot="flyTo" class="shot flex items-end justify-between">
      <div class="flex items-center gap-3">
        <div ref="parcel" class="size-12 rounded-lg bg-linear-to-br from-orange-300 to-orange-600" />
        <UButton size="sm" color="neutral" variant="outline" @click="toCart">Add to cart</UButton>
      </div>
      <div ref="cart" class="mb-16 flex items-center gap-2 rounded-lg border border-default px-3 py-2 text-sm"><UIcon name="i-lucide-shopping-cart" class="size-5" /><BaseKitNumber :value="inCart" /></div>
    </div>

    <div data-shot="useOptimistic" class="shot flex items-center gap-4">
      <UButton color="neutral" variant="outline" :aria-pressed="liked" aria-label="Like" @click="toggleLike">
        <BaseKitIconSwap :name="liked ? 'i-lucide-heart-pulse' : 'i-lucide-heart'" :class="{ 'text-error': liked }" />
        <span class="tabular-nums">{{ likes }}</span>
      </UButton>
      <USwitch v-model="failing" label="Server says no" />
    </div>

    <div data-shot="BaseKitCheckButton" class="shot flex items-center gap-2">
      <BaseKitCheckButton :checked="milk" @toggle="milk = !milk" />
      <BaseKitStrike :active="milk">Two litres of milk</BaseKitStrike>
    </div>

    <div data-shot="BaseKitStrike" class="shot flex items-center gap-3 text-sm">
      <UButton size="sm" color="neutral" variant="outline" @click="milk = !milk">{{ milk ? 'Undo' : 'Strike' }}</UButton>
      <BaseKitStrike :active="milk">Call the printer about the second proof</BaseKitStrike>
    </div>

    <div data-shot="BaseKitCollapse" class="shot space-y-3">
      <UButton size="sm" color="neutral" variant="outline" @click="folded = !folded">{{ folded ? 'Fold' : 'Unfold' }}</UButton>
      <BaseKitCollapse :open="folded"><p class="rounded-lg border border-default px-4 py-3 text-sm">This row folds away to nothing.</p></BaseKitCollapse>
      <p class="text-sm">What stands below follows.</p>
    </div>

    <div data-shot="BaseKitTabs" class="shot">
      <BaseKitTabs v-model="tab" :items="tabs">
        <template #overview>
          <p class="text-sm text-muted">
            Three sections, one URL. The active pane renders in the matching slot.
          </p>
        </template>
        <template #members>
          <p class="text-sm text-muted">
            Members pane.
          </p>
        </template>
        <template #billing>
          <p class="text-sm text-muted">
            Billing pane.
          </p>
        </template>
      </BaseKitTabs>
    </div>

    <div data-shot="BaseKitTabRow" class="shot space-y-6">
      <BaseKitTabRow v-for="width in ['100%', '34rem', '12rem']" :key="width" :style="{ width }" :items="areas" :active="area" @select="area = $event" />
    </div>

    <div data-shot="BaseKitSectionTabs" class="shot">
      <BaseKitSectionTabs :items="sections" bar-class="border border-default rounded-md bg-default">
        <template #default="{ section, sub }">
          <p class="text-sm text-muted">
            Section <code>{{ section }}</code>, sub-section <code>{{ sub }}</code> — both in the address.
          </p>
        </template>
      </BaseKitSectionTabs>
    </div>

    <div data-shot="BaseKitScopeBreadcrumb" class="shot">
      <BaseKitScopeBreadcrumb :levels="scope" :marker="{ icon: 'i-lucide-flag' }">
        <template #after>
          <UBadge label="Active" color="success" variant="subtle" />
        </template>
      </BaseKitScopeBreadcrumb>
    </div>

    <div data-shot="BaseKitSettingRow" class="shot">
      <BaseKitSettingRow
        title="Public listing"
        description="Show this page in the site-wide index and in search results."
      >
        <USwitch :model-value="true" />
      </BaseKitSettingRow>
    </div>

    <div data-shot="BaseKitOptionList" class="shot">
      <BaseKitOptionList v-model="options" :locked-values="['active']" />
    </div>

    <div data-shot="BaseKitFormSection" class="shot">
      <BaseKitFormSection
        title="Who may start topics?"
        description="Empty means everyone who can see the section. Otherwise limited to the roles, users or groups picked below."
      >
        <UFormField label="Users" help="Named people, regardless of role.">
          <USelectMenu :items="[]" placeholder="Pick users …" class="w-full" />
        </UFormField>
        <UFormField label="Roles">
          <USelectMenu :items="[]" placeholder="Pick roles …" class="w-full" />
        </UFormField>
      </BaseKitFormSection>
    </div>

    <div data-shot="BaseKitEmptyState" class="shot">
      <BaseKitEmptyState
        title="No pages yet"
        description="Create your first page to see it listed here."
        icon="i-lucide-file-text"
      />
    </div>

    <div data-shot="BaseKitChoiceCard" class="shot max-w-sm">
      <BaseKitChoiceCard
        title="Two columns"
        description="Wide content next to a narrow sidebar."
        :active="true"
      />
    </div>

    <div data-shot="BaseKitChoiceCard-change" class="shot grid max-w-2xl grid-cols-2 gap-4">
      <BaseKitChoiceCard
        v-for="o in [{ id: 'one', title: 'One column' }, { id: 'two', title: 'Two columns' }]" :key="o.id"
        :title="o.title" :active="layout === o.id" active-label="Active" apply-label="Apply" ratio="h-16" @apply="layout = o.id"
      />
    </div>

    <div data-shot="BaseKitChart-values" class="shot space-y-5">
      <UButton size="sm" color="neutral" variant="outline" @click="quarter = 1 - quarter">Other quarter</UButton>
      <div class="grid gap-5 sm:grid-cols-2">
        <BaseKitStatTile label="Pages" :value="figures.pages" icon="i-lucide-file-text" />
        <BaseKitChartMeter :value="figures.used" :total="200" label="Storage used" hint="of 200 GB" />
      </div>
      <BaseKitChartBars :items="figures.bars.map(([label, value]) => ({ key: label, label, value }))" />
    </div>

    <div data-shot="BaseKitPending" class="shot">
      <BaseKitPending label="Loading pages" size="inline" />
    </div>

    <div data-shot="BaseKitPending-skeleton" class="shot space-y-3">
      <UButton size="sm" color="neutral" variant="outline" @click="articlePending = !articlePending">{{ articlePending ? 'Data arrives' : 'Load again' }}</UButton>
      <BaseKitPending :pending="articlePending" class="max-w-sm">
        <template #skeleton>
          <div class="space-y-3 rounded-lg border border-default p-3">
            <USkeleton class="h-32" />
            <div class="flex items-center gap-3"><USkeleton class="size-9 rounded-full" /><div class="space-y-2"><USkeleton class="h-4 w-36" /><USkeleton class="h-3 w-24" /></div></div>
            <div class="space-y-2 py-0.5"><USkeleton class="h-3.5" /><USkeleton class="h-3.5 w-2/3" /></div>
          </div>
        </template>
        <div class="space-y-3 rounded-lg border border-default p-3">
          <div class="h-32 rounded-md bg-linear-to-br from-orange-300 to-orange-600" />
          <div class="flex items-center gap-3"><div class="size-9 rounded-full bg-indigo-500" /><div><p class="text-sm font-medium">Halo lamp</p><p class="text-xs text-muted">Studio, 2 min read</p></div></div>
          <p class="text-sm text-muted">Hand-blown glass, warm light and a dimmer that remembers where it was.</p>
        </div>
      </BaseKitPending>
    </div>

    <div data-shot="BaseKitResizeHandle" class="shot">
      <div class="flex h-28 overflow-hidden rounded-lg border border-default text-sm">
        <p class="min-w-0 flex-1 p-4">Content</p>
        <BaseKitResizeHandle v-model:width="paneWidth" :min="160" :max="420" :reset="260" />
        <p class="shrink-0 bg-muted p-4" :style="{ width: `${paneWidth}px` }">Settings, {{ Math.round(paneWidth) }} px</p>
      </div>
    </div>

    <div data-shot="BaseKitTabBar" class="shot">
      <BaseKitTabBar
        class="max-w-sm" label="Example"
        :items="[
          { key: 'home', label: 'Home', icon: 'i-lucide-house', active: tabBar === 'home' },
          { key: 'inbox', label: 'Inbox', icon: 'i-lucide-inbox', badge: 2, active: tabBar === 'inbox' },
          { key: 'more', label: 'More', icon: 'i-lucide-menu', active: tabBar === 'more' },
        ]"
        @select="tabBar = $event"
      />
    </div>

    <div data-shot="BaseKitPullToRefresh" class="shot">
      <div ref="scroller" class="h-40 max-w-sm overflow-y-auto rounded-lg border border-default">
        <BaseKitPullToRefresh :target="scroller" :refresh="() => wait(1200)" />
        <p v-for="n in 8" :key="n" class="border-b border-default px-4 py-3 text-sm">{{ n === 1 ? 'Pull down here, touch only' : `Entry ${n}` }}</p>
      </div>
    </div>

    <div data-shot="BaseKitTextDiff" class="shot text-sm">
      <BaseKitTextDiff before="The office is open on Monday from nine to five." after="The office is open on Monday and Friday from ten to five." />
    </div>

    <div data-shot="BaseKitDataTable" class="shot">
      <BaseKitDataTable
        :columns="columns"
        :rows="rows"
        :page-size="10"
        create-label="New page"
      />
    </div>

    <div data-shot="BaseKitStatBand" class="shot">
      <BaseKitStatBand
        label="Where you stand"
        :items="[
          { key: 'todo', label: 'To do', value: 4, hint: 'tasks', to: '/' },
          { key: 'late', label: 'Overdue', value: 1, hint: 'do this first', tone: 'alert', to: '/' },
          { key: 'coupons', label: 'Coupons', value: 9, hint: 'next expiry 17 Jan' },
          { key: 'news', label: 'Unread news', value: 4, hint: 'since your last visit' },
        ]"
      />
    </div>

    <div data-shot="BaseKitList" class="shot max-w-xl">
      <BaseKitList>
        <BaseKitListItem title="Meter reading, week 2" meta="due 11 Jan · 2 days overdue" tone="error" to="/">
          <template #trailing><UBadge color="error" variant="subtle" size="sm">Overdue</UBadge></template>
        </BaseKitListItem>
        <BaseKitListItem title="Window display: January campaign" meta="due 15 Jan · in 2 days" to="/" />
        <BaseKitListItem title="Check energy labels on phones" meta="due 22 Jan · in 9 days" to="/" />
        <BaseKitListItem title="Risk assessment 2026" meta="done 4 Jan" muted to="/" />
      </BaseKitList>
    </div>

    <div data-shot="BaseKitSection" class="shot grid gap-8 sm:grid-cols-2">
      <BaseKitSection id="shot-section-news" title="Latest" :link="{ label: 'All news', to: '/' }">
        <BaseKitList variant="plain">
          <BaseKitListItem title="Switch off the LED wall lights" meta="11 Jan · Shop fittings" to="/" />
          <BaseKitListItem title="Window display: January campaign" meta="8 Jan · Window" to="/" />
        </BaseKitList>
      </BaseKitSection>
      <BaseKitSection id="shot-section-coupons" title="Coupons" description="9 coupons available. The next one expires on 17 Jan." dense>
        <UButton size="sm" color="neutral" variant="outline" icon="i-lucide-ticket">Open coupons</UButton>
      </BaseKitSection>
    </div>

    <div data-shot="BaseKitStatTile" class="shot grid grid-cols-3 gap-4">
      <BaseKitStatTile label="Pages" :value="148" icon="i-lucide-file-text" />
      <BaseKitStatTile label="Drafts" :value="12" hint="not public" icon="i-lucide-pencil" />
      <BaseKitStatTile label="Broken links" :value="3" tone="alert" icon="i-lucide-unlink" />
    </div>

    <div data-shot="BaseKitRecordPicker" class="shot max-w-sm">
      <BaseKitRecordPicker v-model="record" :items="recordItems" title="Link target" />
    </div>

    <div data-shot="BaseKitIconPicker" class="shot max-w-sm">
      <BaseKitIconPicker v-model="icon" />
    </div>

    <div data-shot="BaseKitFileUpload" class="shot max-w-sm">
      <BaseKitFileUpload accept="image/*" label="Drop an image or choose a file" :progress="uploaded" @select="fakeFile" />
    </div>

    <div data-shot="BaseKitBackLink" class="shot">
      <BaseKitBackLink to="/" />
    </div>

    <div data-shot="BaseKitViewLink" class="shot">
      <BaseKitViewLink to="https://example.com" />
    </div>

    <div data-shot="BaseKitConfirmModal-trigger" class="shot">
      <UButton color="error" icon="i-lucide-trash-2" @click="askSomething">
        Delete page
      </UButton>
    </div>

    <div data-shot="BaseKitMarkdownEditor" class="shot">
      <BaseKitMarkdownEditor v-model="markdown" />
    </div>

    <div data-shot="BaseKitChartFigure" class="shot">
      <BaseKitChartFigure title="Traffic by source" subtitle="Last 30 days">
        <BaseKitChartBars :items="barItems" />
      </BaseKitChartFigure>
    </div>

    <div data-shot="BaseKitChartBars" class="shot">
      <BaseKitChartBars :items="barItems" />
    </div>

    <div data-shot="BaseKitChartColumns" class="shot">
      <BaseKitChartColumns :categories="categories" :series="series" :height="200" />
    </div>

    <div data-shot="BaseKitChartLegend" class="shot">
      <BaseKitChartLegend :items="series.map(s => ({ key: s.key, label: s.label }))" />
    </div>

    <div data-shot="BaseKitChartDonut" class="shot max-w-sm">
      <BaseKitChartDonut :slices="slices" center-label="Items" />
    </div>

    <div data-shot="BaseKitChartMeter" class="shot max-w-sm">
      <BaseKitChartMeter :value="148" :total="200" label="Storage used" hint="of 200 GB" />
    </div>

    <div data-shot="BaseKitChartSparkline" class="shot max-w-xs">
      <BaseKitStatTile label="CPU temperature" :value="74" display="74 °C">
        <template #trend>
          <BaseKitChartSparkline :points="sparkPoints" :threshold="80" aria-label="CPU temperature, 24 h" />
        </template>
      </BaseKitStatTile>
    </div>

    <div data-shot="BaseKitChartShare" class="shot max-w-md">
      <table class="w-full text-sm">
        <tbody>
          <tr v-for="row in [{ n: 'Lobby', on: 28, off: 2 }, { n: 'Entrance', on: 19, off: 11 }, { n: 'Café', on: 30, off: 0 }]" :key="row.n">
            <td class="py-1.5 pr-3">{{ row.n }}</td>
            <td class="w-12 py-1.5 pr-3 text-right tabular-nums">{{ row.on }}</td>
            <td class="w-40 py-1.5"><BaseKitChartShare :value="row.on" :rest="row.off" :max="30" :label="row.n" /></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div data-shot="BaseKitChartStrip" class="shot">
      <BaseKitChartStrip :from="stripFrom" :to="stripTo" :segments="stripSegments" aria-label="Availability, last 7 days" />
    </div>

    <div data-shot="BaseKitChartColumns-projected" class="shot">
      <BaseKitChartColumns :categories="months" :series="monthSeries" :projected="[5]" :threshold="400" :height="180" />
    </div>
  </div>
</template>

<style>
/* Shot areas get a ground of their own. An element screenshot without a
   background comes out transparent and then looks accidental on GitHub,
   depending on the theme. */
.shot {
  background: var(--ui-bg);
  padding: 1.5rem;
  border-radius: 0.5rem;
}
</style>
