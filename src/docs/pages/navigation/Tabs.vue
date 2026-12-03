<script setup lang="ts">
import { ref } from "vue";
import { EcoTabs, type EcoTabItem } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const views: EcoTabItem[] = [
	{ key: "open", label: "Open", count: 12, notify: true },
	{ key: "scheduled", label: "Scheduled", count: 4 },
	{ key: "closed", label: "Closed", count: 248 },
	{ key: "archived", label: "Archived" },
];
const view = ref("open");

const sections: EcoTabItem[] = [
	{ key: "activity", label: "Activity", count: 3, notify: true },
	{ key: "details", label: "Details" },
	{ key: "history", label: "History", count: 26 },
];
const section = ref("activity");

const plain: EcoTabItem[] = [
	{ key: "overview", label: "Overview" },
	{ key: "usage", label: "Usage" },
	{ key: "billing", label: "Billing" },
];
const plainTab = ref("overview");

const record: EcoTabItem[] = [
	{ key: "summary", label: "Summary", icon: "file-list-3-line", href: "#summary" },
	{ key: "vehicles", label: "Vehicles", icon: "car-line", href: "#vehicles", count: "1,204" },
	{ key: "drivers", label: "Drivers", icon: "steering-2-line", href: "#drivers", count: 986 },
	{ key: "billing", label: "Billing", icon: "bill-line", href: "#billing" },
];
const recordTab = ref("summary");

const routedTabs: EcoTabItem[] = [
	{ key: "tabs", label: "Tabs", to: "/docs/navigation/tabs" },
	{ key: "pagination", label: "Pagination", to: "/docs/navigation/pagination" },
	{ key: "disclosure", label: "Disclosure", to: "/docs/navigation/disclosure" },
];

const routedCode = `<!-- Each tab is a RouterLink: no page load, and the tab of the current route is current -->
<EcoTabs size="page" label="Account" :items="[
  { key: 'summary', label: 'Summary', to: { name: 'account-summary', params: { id } } },
  { key: 'vehicles', label: 'Vehicles', to: { name: 'account-vehicles', params: { id } } },
  { key: 'billing', label: 'Billing', to: { name: 'account-billing', params: { id } } },
]" />
<div class="tabpanel"><RouterView /></div>`;
const routedCodeReact = `{/* Each tab renders your router's Link; pass the current route's key as value */}
<EcoTabs size="page" label="Account" as={Link} value={currentKey} items={[
  { key: "summary", label: "Summary", to: \`/accounts/\${id}\` },
  { key: "vehicles", label: "Vehicles", to: \`/accounts/\${id}/vehicles\` },
  { key: "billing", label: "Billing", to: \`/accounts/\${id}/billing\` },
]} />
<div className="tabpanel"><Outlet /></div>`;

const pageCode = `<script setup lang="ts">
const view = ref("open");
const views = [
  { key: "open", label: "Open", count: 12, notify: true },
  { key: "scheduled", label: "Scheduled", count: 4 },
  { key: "closed", label: "Closed", count: 248 },
  { key: "archived", label: "Archived" },
];
<` + `/script>

<EcoTabs v-model="view" :items="views" size="page" label="Views">
  <template #panel>…the {{ view }} list…</template>
</EcoTabs>`;
const pageCodeReact = `const [view, setView] = useState("open");
const views = [
  { key: "open", label: "Open", count: 12, notify: true },
  { key: "scheduled", label: "Scheduled", count: 4 },
  { key: "closed", label: "Closed", count: 248 },
  { key: "archived", label: "Archived" },
];

<EcoTabs
  value={view}
  onChange={setView}
  items={views}
  size="page"
  label="Views"
  renderPanel={() => <>…the {view} list…</>}
/>`;

const sectionCode = `<EcoTabs v-model="section" :items="[
  { key: 'activity', label: 'Activity', count: 3, notify: true },
  { key: 'details', label: 'Details' },
  { key: 'history', label: 'History', count: 26 },
]" label="Sections">
  <template #panel-activity>…</template>
  <template #panel-details>…</template>
  <template #panel-history>…</template>
</EcoTabs>`;
const sectionCodeReact = `<EcoTabs
  value={section}
  onChange={setSection}
  label="Sections"
  items={[
    { key: "activity", label: "Activity", count: 3, notify: true },
    { key: "details", label: "Details" },
    { key: "history", label: "History", count: 26 },
  ]}
  renderPanel={{
    activity: () => <>…</>,
    details: () => <>…</>,
    history: () => <>…</>,
  }}
/>`;

const plainCode = `<EcoTabs v-model="tab" size="page" label="Views" :items="[
  { key: 'overview', label: 'Overview' },
  { key: 'usage', label: 'Usage' },
  { key: 'billing', label: 'Billing' },
]" />`;
const plainCodeReact = `<EcoTabs value={tab} onChange={setTab} size="page" label="Views" items={[
  { key: "overview", label: "Overview" },
  { key: "usage", label: "Usage" },
  { key: "billing", label: "Billing" },
]} />`;

const linkCode = `<!-- Every item has an href: renders nav.tabs with a.tab and aria-current="page" -->
<EcoTabs v-model="tab" size="page" label="Record" :items="[
  { key: 'summary', label: 'Summary', icon: 'file-list-3-line', href: '/accounts/42' },
  { key: 'vehicles', label: 'Vehicles', icon: 'car-line', href: '/accounts/42/vehicles', count: '1,204' },
  { key: 'drivers', label: 'Drivers', icon: 'steering-2-line', href: '/accounts/42/drivers', count: 986 },
  { key: 'billing', label: 'Billing', icon: 'bill-line', href: '/accounts/42/billing' },
]">
  <template #panel-summary><dl class="kv">…</dl></template>
</EcoTabs>`;
const linkCodeReact = `{/* Every item has an href: renders nav.tabs with a.tab and aria-current="page" */}
<EcoTabs
  value={tab}
  onChange={setTab}
  size="page"
  label="Record"
  items={[
    { key: "summary", label: "Summary", icon: "file-list-3-line", href: "/accounts/42" },
    { key: "vehicles", label: "Vehicles", icon: "car-line", href: "/accounts/42/vehicles", count: "1,204" },
    { key: "drivers", label: "Drivers", icon: "steering-2-line", href: "/accounts/42/drivers", count: 986 },
    { key: "billing", label: "Billing", icon: "bill-line", href: "/accounts/42/billing" },
  ]}
  renderPanel={{ summary: () => <dl className="kv">…</dl> }}
/>`;

const rows = [
	{ name: "items", type: "EcoTabItem[]", description: "{ key, label, count?, notify?, icon?, href?, to?, disabled? }. notify renders the count as badge--notification (one tab per row at most). to is a vue-router destination: the tab renders through RouterLink and is current while its route is active (a nested view below it included); a string falls back to a plain link without the router.", react: { description: "{ key, label, count?, notify?, icon?, href?, to?, disabled? }. notify renders the count as badge--notification (one tab per row at most). With as (your router's Link) on EcoTabs, each tab renders it with the item's to; without as, a string to becomes the href. Pass the current route's key as value." } },
	{ name: "v-model", type: "string", default: "first tab", description: "Key of the active tab.", react: { name: "value / defaultValue / onChange", description: "Key of the active tab; onChange(key) fires when it changes." } },
	{ name: "size", type: '"page" | "section"', default: '"section"', description: "page → tabs--page for the screen's main views; section tabs share the width equally." },
	{ name: "label", type: "string", description: "Accessible name of the row." },
	{ name: "#panel-<key> / #panel", type: "slot", description: "Content in tabpanel under the row, 16px clear of the rule.", react: { name: "renderPanel", type: "((scope: { item }) => ReactNode) | Record<string, (scope: { item }) => ReactNode>", description: "Content in tabpanel under the row, 16px clear of the rule: one function for every tab, or a record of functions by tab key." } },
	{ name: "@change", type: "(key: string) => void", description: "Fires when the active tab changes.", react: false as const },
];
</script>

<template>
	<DocPage
		group="Navigation"
		title="Tabs"
		summary="A row of views of one thing, the active one underlined in accent: page tabs across a screen, or section tabs inside a card."
		:components="['EcoTabs']"
	>
		<DemoBlock
			title="Page tabs"
			description="The screen's main views. Arrow keys, Home and End move between tabs; only the tab where acting is possible takes the filled notification count. A row wider than its container scrolls sideways instead of wrapping or widening the page."
			:code="pageCode"
			:react="pageCodeReact"
			column
		>
			<div>
				<EcoTabs v-model="view" :items="views" size="page" label="Views">
					<template #panel>
						<p class="body-sm" style="margin: 0; color: var(--text-secondary)">
							Showing the <b>{{ views.find((v) => v.key === view)?.label }}</b> requests.
						</p>
					</template>
				</EcoTabs>
			</div>
		</DemoBlock>

		<DemoBlock title="Section tabs" description="Two to four short sections inside a card or a drawer." :code="sectionCode" :react="sectionCodeReact" column>
			<div>
				<EcoTabs v-model="section" :items="sections" label="Sections" style="margin-top: 0">
					<template #panel-activity><p class="body-sm" style="margin: 0">3 new replies since your last visit.</p></template>
					<template #panel-details><p class="body-sm" style="margin: 0">Owner, region and plan for this account.</p></template>
					<template #panel-history><p class="body-sm" style="margin: 0">26 changes, newest first.</p></template>
				</EcoTabs>
			</div>
		</DemoBlock>

		<DemoBlock title="No counts" :code="plainCode" :react="plainCodeReact" column>
			<EcoTabs v-model="plainTab" :items="plain" size="page" label="Views" />
		</DemoBlock>

		<DemoBlock
			title="Links to views, with icons and a panel"
			description="When each view is worth a URL, give every tab an href: the row becomes nav.tabs with aria-current, and the browser history does the rest."
			:code="linkCode"
			:react="linkCodeReact"
			column
		>
			<div>
				<EcoTabs v-model="recordTab" :items="record" size="page" label="Record">
					<template #panel-summary>
						<dl class="kv" style="max-width: 420px">
							<dt>Account</dt>
							<dd>Northwind Logistics</dd>
							<dt>Since</dt>
							<dd class="num">March 2019</dd>
							<dt>Region</dt>
							<dd>North America</dd>
						</dl>
					</template>
					<template #panel-vehicles><p class="body-sm" style="margin: 0">1,204 vehicles on this account.</p></template>
					<template #panel-drivers><p class="body-sm" style="margin: 0">986 drivers on this account.</p></template>
					<template #panel-billing><p class="body-sm" style="margin: 0">Invoiced monthly in USD.</p></template>
				</EcoTabs>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Through the router"
			description="With vue-router installed, give every tab a `to`: each renders an anchor with the resolved href and navigates without a page load, and the tab of the current route is current, through back and forward too. Modifier-clicks still open a new tab. Render the view with RouterView under the row."
			:code="routedCode" :react="routedCodeReact"
			column
		>
			<EcoTabs :items="routedTabs" size="page" label="Navigation components" />
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
