<script setup lang="ts">
import { computed, ref } from "vue";
import { EcoDataTable, EcoKeyValue } from "vue-ecosphere";
import type { EcoRowKey, EcoTableColumn, EcoTableSort } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

type Tone = "warning" | "danger" | "accent";
interface Row {
	id: string;
	request: string;
	sub: string;
	initials: string;
	owner: string;
	status: string;
	tone: Tone;
	destination: string;
	region: string;
	created: string;
	createdAt: number;
	age: number;
	seats: number;
	cost: number;
}
const all: Row[] = [
	{ id: "1", request: "Access review", sub: "Contractor group", initials: "GK", owner: "Grace Kim", status: "Pending", tone: "warning", destination: "Primary cluster", region: "eu-west-1", created: "12 Nov 2026", createdAt: 20261112, age: 12, seats: 14, cost: 1240 },
	{ id: "2", request: "Cluster failover drill", sub: "Quarterly test", initials: "AW", owner: "Adam Woods", status: "Blocked", tone: "danger", destination: "Primary cluster", region: "us-east-2", created: "3 Nov 2026", createdAt: 20261103, age: 21, seats: 32, cost: 4980 },
	{ id: "3", request: "Deploy request", sub: "Release 4.12", initials: "DO", owner: "Daniel Okafor", status: "Pending", tone: "warning", destination: "Primary cluster", region: "eu-west-1", created: "21 Nov 2026", createdAt: 20261121, age: 3, seats: 12, cost: 860 },
	{ id: "4", request: "Key rotation", sub: "Primary cluster", initials: "FA", owner: "Felipe Alfaro", status: "Pending", tone: "warning", destination: "Primary cluster", region: "ap-south-1", created: "18 Nov 2026", createdAt: 20261118, age: 6, seats: 31, cost: 2115.5 },
	{ id: "5", request: "Replica resize", sub: "Analytics cluster", initials: "EP", owner: "Elena Petrova", status: "Pending", tone: "warning", destination: "Analytics warehouse", region: "eu-central-1", created: "20 Nov 2026", createdAt: 20261120, age: 4, seats: 18, cost: 1602 },
	{ id: "6", request: "Seat increase", sub: "40 → 55 seats", initials: "KC", owner: "Kiara Casmer", status: "Blocked", tone: "danger", destination: "Edge cache", region: "us-west-1", created: "15 Nov 2026", createdAt: 20261115, age: 9, seats: 55, cost: 6050 },
	{ id: "7", request: "Usage export", sub: "Monthly report", initials: "HS", owner: "Hana Sato", status: "In review", tone: "accent", destination: "Analytics warehouse", region: "ap-northeast-1", created: "22 Nov 2026", createdAt: 20261122, age: 2, seats: 9, cost: 420 },
];
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const columns: EcoTableColumn[] = [
	{ key: "request", label: "Request", sortable: true },
	{ key: "owner", label: "Owner", sortable: true },
	{ key: "status", label: "Status" },
	{ key: "destination", label: "Destination" },
	{ key: "region", label: "Region" },
	{ key: "created", label: "Created", sortable: true, sortValue: (r) => r.createdAt },
	{ key: "age", label: "Age", numeric: true, sortable: true, format: (v) => `${v}d` },
	{ key: "seats", label: "Seats", numeric: true, sortable: true },
	{ key: "cost", label: "Monthly cost", numeric: true, format: (v) => money.format(v as number) },
	{ key: "actions", label: "Actions", action: true },
];

const rows = ref<Row[]>([...all]);
const query = ref("cluster");
const sort = ref<EcoTableSort | null>({ key: "request", dir: "asc" });
const selected = ref<EcoRowKey[]>([]);
const state = ref<"rows" | "loading" | "error">("rows");

const shown = computed(() => {
	const q = query.value.trim().toLowerCase();
	if (!q) return rows.value;
	return rows.value.filter((r) => [r.request, r.sub, r.owner, r.destination].some((s) => s.toLowerCase().includes(q)));
});
function removeSelected() {
	const s = new Set(selected.value);
	rows.value = rows.value.filter((r) => !s.has(r.id));
	selected.value = [];
}
function reset() {
	rows.value = [...all];
	query.value = "";
	state.value = "rows";
}

const code = `<EcoDataTable
  title="Open requests"
  :count="rows.length"
  :columns="columns"
  :rows="shown"
  selectable
  pin-first
  pin-last
  max-height="330px"
  v-model:selected="selected"
  v-model:sort="sort"
  :row-label="(r) => r.request"
>
  <template #tools>
    <button class="iconbtn iconbtn--sm" type="button" aria-label="Refresh"><i class="ri-refresh-line" aria-hidden="true"></i></button>
    <button class="iconbtn iconbtn--sm" type="button" aria-label="Download"><i class="ri-download-2-line" aria-hidden="true"></i></button>
  </template>
  <template #actions="{ selected }">
    <button class="btn btn--secondary btn--sm" type="button"><i class="ri-user-shared-line" aria-hidden="true"></i>Reassign</button>
    <button class="btn btn--danger btn--sm" type="button" @click="remove(selected)">
      <i class="ri-delete-bin-line" aria-hidden="true"></i>Delete {{ selected.length }} requests</button>
  </template>
  <template #bar>
    <div class="dtable__find"><!-- EcoSearchField + "Clear filters" --></div>
  </template>
  <template #cell-request="{ row }">
    <span class="table__t">{{ row.request }}</span><span class="table__s">{{ row.sub }}</span>
  </template>
  <template #empty>
    <div class="empty">…No matches…</div>
  </template>
  <template #footer>
    <div class="pager pager--bar"><p class="pager__c">1–7 of 7</p>…</div>
  </template>
</EcoDataTable>`;
const codeReact = `const [selected, setSelected] = useState<EcoRowKey[]>([]);
const [sort, setSort] = useState<EcoTableSort | null>({ key: "request", dir: "asc" });

<EcoDataTable
  title="Open requests"
  count={rows.length}
  columns={columns}
  rows={shown}
  selectable
  pinFirst
  pinLast
  maxHeight="330px"
  selected={selected}
  onSelectedChange={setSelected}
  sort={sort}
  onSortChange={setSort}
  rowLabel={(r) => r.request}
  tools={
    <>
      <button className="iconbtn iconbtn--sm" type="button" aria-label="Refresh"><i className="ri-refresh-line" aria-hidden="true"></i></button>
      <button className="iconbtn iconbtn--sm" type="button" aria-label="Download"><i className="ri-download-2-line" aria-hidden="true"></i></button>
    </>
  }
  renderActions={({ selected }) => (
    <>
      <button className="btn btn--secondary btn--sm" type="button"><i className="ri-user-shared-line" aria-hidden="true"></i>Reassign</button>
      <button className="btn btn--danger btn--sm" type="button" onClick={() => remove(selected)}>
        <i className="ri-delete-bin-line" aria-hidden="true"></i>Delete {selected.length} requests</button>
    </>
  )}
  bar={<div className="dtable__find">{/* EcoSearchField + "Clear filters" */}</div>}
  renderCell={{
    request: ({ row }) => (
      <><span className="table__t">{row.request}</span><span className="table__s">{row.sub}</span></>
    ),
  }}
  empty={<div className="empty">…No matches…</div>}
  footer={<div className="pager pager--bar"><p className="pager__c">1–7 of 7</p>…</div>}
/>`;

const detailColumns: EcoTableColumn[] = [
	{ key: "request", label: "Request", sortable: true },
	{ key: "owner", label: "Owner", sortable: true },
	{ key: "status", label: "Status" },
	{ key: "age", label: "Age", numeric: true, sortable: true, format: (v) => `${v}d` },
];
const detailSelected = ref<EcoRowKey[]>([]);
const expanded = ref<EcoRowKey[]>(["4"]);
const facts = (r: Row) => [
	{ term: "Destination", value: r.destination },
	{ term: "Region", value: r.region, num: true },
	{ term: "Created", value: r.created },
	{ term: "Seats", value: r.seats, num: true },
	{ term: "Monthly cost", value: money.format(r.cost), num: true },
];

const expandCode = `<EcoDataTable
  title="Open requests"
  :columns="columns"
  :rows="rows"
  selectable
  expandable
  compact
  v-model:selected="selected"
  v-model:expanded="expanded"
  :row-label="(r) => r.request"
>
  <template #cell-request="{ row }">
    <span class="table__t">{{ row.request }}</span><span class="table__s">{{ row.sub }}</span>
  </template>
  <template #expanded="{ row }">
    <EcoKeyValue grid :items="[
      { term: 'Destination', value: row.destination },
      { term: 'Region', value: row.region, num: true },
      { term: 'Created', value: row.created },
      { term: 'Seats', value: row.seats, num: true },
      { term: 'Monthly cost', value: money.format(row.cost), num: true },
    ]" />
  </template>
</EcoDataTable>
<!-- Only some rows: :expandable="(row) => row.status !== 'Blocked'" -->`;
const expandCodeReact = `const [selected, setSelected] = useState<EcoRowKey[]>([]);
const [expanded, setExpanded] = useState<EcoRowKey[]>([]);

<EcoDataTable
  title="Open requests"
  columns={columns}
  rows={rows}
  selectable
  expandable
  compact
  selected={selected}
  onSelectedChange={setSelected}
  expanded={expanded}
  onExpandedChange={setExpanded}
  rowLabel={(r) => r.request}
  renderCell={{
    request: ({ row }) => (
      <><span className="table__t">{row.request}</span><span className="table__s">{row.sub}</span></>
    ),
  }}
  renderExpanded={({ row }) => (
    <EcoKeyValue grid items={[
      { term: "Destination", value: row.destination },
      { term: "Region", value: row.region, num: true },
      { term: "Created", value: row.created },
      { term: "Seats", value: row.seats, num: true },
      { term: "Monthly cost", value: money.format(row.cost), num: true },
    ]} />
  )}
/>
// Only some rows: expandable={(row) => row.status !== "Blocked"}`;

const stateCode = `<EcoDataTable title="Open requests" :columns="columns" :rows="[]" loading />
<EcoDataTable title="Open requests" error="The server took too long to sort by Monthly cost. Clearing the sort usually helps." @retry="load">
  <template #error-actions>
    <button class="btn btn--secondary btn--sm" type="button" @click="sort = null">Clear sorting</button>
    <button class="btn btn--secondary btn--sm" type="button" @click="load">Retry</button>
  </template>
</EcoDataTable>`;
const stateCodeReact = `<EcoDataTable title="Open requests" columns={columns} rows={[]} loading />
<EcoDataTable
  title="Open requests"
  error="The server took too long to sort by Monthly cost. Clearing the sort usually helps."
  onRetry={load}
  errorActions={
    <>
      <button className="btn btn--secondary btn--sm" type="button" onClick={() => setSort(null)}>Clear sorting</button>
      <button className="btn btn--secondary btn--sm" type="button" onClick={load}>Retry</button>
    </>
  }
/>`;

const props = [
	{ name: "title / count", type: "string / string | number", description: "dtable__t in the display face, and the total beside it." },
	{ name: "label", type: "string", description: "aria-label of the frame (defaults to title)." },
	{ name: "columns / rows / rowKey", type: "—", description: "Passed to EcoTable; #cell-<key> and #head-<key> slots are forwarded.", react: { description: "Passed to EcoTable, with renderCell and renderHead." } },
	{ name: "selectable + v-model:selected", type: "(string | number)[]", description: "When rows are checked the top bar switches to is-sel: “N selected”, #actions, and Clear selection.", react: { name: "selectable + selected / onSelectedChange", description: "When rows are checked the top bar switches to is-sel: “N selected”, renderActions, and Clear selection." } },
	{ name: "v-model:sort / manualSort", type: "EcoTableSort | null / boolean", description: "Sorting, internal unless manualSort (server-side)." },
	{ name: "sticky / nowrap / rowHeader", type: "boolean", default: "true", description: "The frame’s defaults: sticky header, one line per row, first column as row header. A cell’s name (table__t) and secondary line (table__s) still wrap inside their column, past a measure of about 168px." },
	{ name: "pinFirst / pinLast / compact", type: "boolean", default: "false", description: "Freeze the name (and selection) column and the action column; compact rows." },
	{ name: "maxHeight", type: "string", description: "Height of dtable__scroll (stylesheet default 420px). is-scrolled is set while scrolled sideways." },
	{ name: "fill", type: "boolean", default: "false", description: "For a screen that only shows this table: the frame takes the page down to the bottom of the window (never under 320px), the rows scroll inside it and the footer stays in view. An empty state sits in the middle of the space." },
	{ name: "loading", type: "boolean", default: "false", description: "Header stays, skeleton rows in the body, aria-busy." },
	{ name: "error / errorTitle", type: "string", default: '— / "Rows did not load."', description: "A notice with Retry (@retry) instead of the table. #error-actions overrides the buttons.", react: { description: "A notice with Retry (onRetry) instead of the table. errorActions (ReactNode) replaces the buttons." } },
	{ name: "#tools / #bar / #footer", type: "—", description: "Toolbar end, search and filter bar (dtable__bar), and pager (dtable__foot)." },
	{ name: "#actions", type: "{ selected, clear }", description: "Bulk actions in the selection bar. One filled button; a destructive one names the count." },
	{ name: "#empty", type: "—", description: "EmptyState markup in the frame when there are no rows." },
	{ name: "expandable + v-model:expanded", type: "boolean | (row) => boolean / (string | number)[]", default: "false / []", description: "Rows that open a full-width detail row (#expanded) under them, and the keys of the open ones. Adds a chevron toggle column after the selection column; frozen columns stay aligned.", react: { name: "expandable + expanded / onExpandedChange", description: "Rows that open a full-width detail row (renderExpanded) under them, and the keys of the open ones. Adds a chevron toggle column after the selection column; frozen columns stay aligned." } },
	{ name: "#expanded", type: "{ row, index }", description: "Content of an open row's detail row: a row's secondary facts, not child rows (use EcoTreeTable for a hierarchy)." },
	{ name: "expandLabel / collapseLabel", type: "string | (row) => string", default: '"Show details for" / "Hide details for"', description: "The toggle's name: a prefix before rowLabel(row), or the whole name from the row (for word orders a prefix cannot give)." },
	{ name: "expandColumnLabel", type: "string", default: '"Details"', description: "Visually hidden header of the toggle column." },
	{ name: "@expand / @collapse", type: "(row)", description: "A row's detail row opened or closed." },
	{ name: "default slot", type: "—", description: "Frame any other table (e.g. EcoTreeTable) in dtable__scroll instead.", react: { name: "children", type: "ReactNode" } },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Data table"
		summary="The table with its working parts in one frame: title and count, tools, search, sortable headers, selection with a bulk bar, frozen columns and a pager."
		:components="['EcoDataTable']"
	>
		<DemoBlock
			title="Toolbar, search, selection and frozen columns"
			description="Search, sort, check rows to see the selection bar, and delete them. Scroll sideways: the name and action columns stay."
			:code="code" :react="codeReact"
			column
		>
			<div style="width: 920px; max-width: 100%">
				<EcoDataTable
					v-model:selected="selected"
					v-model:sort="sort"
					title="Open requests"
					:count="shown.length.toLocaleString('en-US')"
					:columns="columns"
					:rows="shown"
					selectable
					pin-first
					pin-last
					max-height="330px"
					:loading="state === 'loading'"
					:error="state === 'error' ? 'The server took too long to sort by Monthly cost. Clearing the sort usually helps.' : undefined"
					:row-label="(r) => r.request"
					@retry="state = 'rows'"
				>
					<template #tools>
						<button class="iconbtn iconbtn--sm" type="button" aria-label="Refresh" @click="reset"><i class="ri-refresh-line" aria-hidden="true"></i></button>
						<button class="iconbtn iconbtn--sm" type="button" aria-label="Download"><i class="ri-download-2-line" aria-hidden="true"></i></button>
					</template>
					<template #actions="{ selected: sel }">
						<button class="btn btn--secondary btn--sm" type="button"><i class="ri-user-shared-line" aria-hidden="true"></i>Reassign</button>
						<button class="btn btn--danger btn--sm" type="button" @click="removeSelected">
							<i class="ri-delete-bin-line" aria-hidden="true"></i>Delete {{ sel.length }} {{ sel.length === 1 ? "request" : "requests" }}
						</button>
					</template>
					<template #bar>
						<div class="dtable__find">
							<div class="search" :class="{ 'has-value': query }">
								<i class="search__ico ri-search-line" aria-hidden="true"></i>
								<input v-model="query" class="search__in" type="search" placeholder="Search requests, owners or destinations" aria-label="Search open requests" />
								<button v-if="query" class="search__x" type="button" aria-label="Clear search" @click="query = ''"><i class="ri-close-line" aria-hidden="true"></i></button>
							</div>
							<button v-if="query" class="link link--ul" type="button" @click="query = ''">Clear filters</button>
						</div>
					</template>
					<template #error-actions>
						<button class="btn btn--secondary btn--sm" type="button" @click="(sort = null), (state = 'rows')">Clear sorting</button>
						<button class="btn btn--secondary btn--sm" type="button" @click="state = 'rows'">Retry</button>
					</template>
					<template #cell-request="{ row }"><span class="table__t">{{ row.request }}</span><span class="table__s">{{ row.sub }}</span></template>
					<template #cell-owner="{ row }"><span class="table__cell"><span class="avatar avatar--xs" aria-hidden="true">{{ row.initials }}</span>{{ row.owner }}</span></template>
					<template #cell-status="{ row }"><span class="badge" :class="`badge--${row.tone}`"><span class="badge__dot" aria-hidden="true"></span>{{ row.status }}</span></template>
					<template #cell-actions="{ row }">
						<span class="table__act">
							<button class="iconbtn iconbtn--sm" type="button" :aria-label="`Open ${row.request}`"><i class="ri-arrow-right-up-line" aria-hidden="true"></i></button>
							<button class="iconbtn iconbtn--sm" type="button" :aria-label="`More actions for ${row.request}`" aria-haspopup="menu" aria-expanded="false"><i class="ri-more-2-fill" aria-hidden="true"></i></button>
						</span>
					</template>
					<template #empty>
						<div class="empty">
							<span class="empty__ico" aria-hidden="true"><i class="ri-search-line"></i></span>
							<h2 class="empty__t">No <em>matches</em>.</h2>
							<p class="empty__h">Nothing matches this search and these filters. Clearing them brings every row back.</p>
							<div class="tries"><button class="btn btn--primary" type="button" @click="reset"><i class="ri-refresh-line" aria-hidden="true"></i>Clear filters</button></div>
						</div>
					</template>
					<template #footer>
						<div class="pager pager--bar">
							<p class="pager__c">1–{{ shown.length }} of {{ shown.length }}</p>
							<nav class="pager__n" aria-label="Open requests pages">
								<button class="pg" type="button" disabled aria-label="Previous page"><i class="ri-arrow-left-s-line" aria-hidden="true"></i></button>
								<button class="pg on" type="button" aria-current="page">1</button>
								<button class="pg" type="button" disabled aria-label="Next page"><i class="ri-arrow-right-s-line" aria-hidden="true"></i></button>
							</nav>
						</div>
					</template>
				</EcoDataTable>
			</div>
			<div style="display: flex; gap: 8px; flex-wrap: wrap" role="group" aria-label="Demo state">
				<button class="btn btn--secondary btn--sm" type="button" @click="state = 'rows'">Rows</button>
				<button class="btn btn--secondary btn--sm" type="button" @click="state = 'loading'">Loading</button>
				<button class="btn btn--secondary btn--sm" type="button" @click="state = 'error'">Rows did not load</button>
				<button class="btn btn--secondary btn--sm" type="button" @click="query = 'tokyo'">Search with no matches</button>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Expandable rows"
			description="Open a row with its chevron to see the rest of its record. Rows still select, sort and pin as usual; the detail row stays under its row."
			:code="expandCode" :react="expandCodeReact"
			column
		>
			<div style="width: 920px; max-width: 100%">
				<EcoDataTable
					v-model:selected="detailSelected"
					v-model:expanded="expanded"
					title="Open requests"
					:count="all.length"
					:columns="detailColumns"
					:rows="all"
					selectable
					expandable
					compact
					:row-label="(r) => r.request"
				>
					<template #cell-request="{ row }"><span class="table__t">{{ row.request }}</span><span class="table__s">{{ row.sub }}</span></template>
					<template #cell-owner="{ row }"><span class="table__cell"><span class="avatar avatar--xs" aria-hidden="true">{{ row.initials }}</span>{{ row.owner }}</span></template>
					<template #cell-status="{ row }"><span class="badge" :class="`badge--${row.tone}`"><span class="badge__dot" aria-hidden="true"></span>{{ row.status }}</span></template>
					<template #expanded="{ row }"><EcoKeyValue grid :items="facts(row as Row)" /></template>
				</EcoDataTable>
			</div>
			<p class="caption">Open: <code class="doc-code-inline">{{ JSON.stringify(expanded) }}</code></p>
		</DemoBlock>

		<DemoBlock title="Loading and error" description="Keep the header while a page loads. Never show an empty table for an error: say what happened and offer Retry." :code="stateCode" :react="stateCodeReact" column>
			<div style="width: 920px; max-width: 100%; display: grid; gap: 16px">
				<EcoDataTable title="Open requests" :columns="columns.slice(0, 4)" :rows="[]" loading />
				<EcoDataTable title="Open requests" error="The server took too long to sort by Monthly cost. Clearing the sort usually helps." />
			</div>
		</DemoBlock>

		<PropsTable :rows="props" />
	</DocPage>
</template>
