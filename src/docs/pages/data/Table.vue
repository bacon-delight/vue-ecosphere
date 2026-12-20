<script setup lang="ts">
import { computed, ref } from "vue";
import { EcoTable } from "vue-ecosphere";
import type { EcoRowKey, EcoTableColumn, EcoTableSort } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

type Tone = "success" | "warning" | "danger" | "accent" | "neutral";
interface Req {
	id: string;
	request: string;
	sub: string;
	initials: string;
	owner: string;
	team: string;
	status: string;
	tone: Tone;
	age: number;
	seats: number;
	update: string;
	region: string;
}

const requests: Req[] = [
	{ id: "r1", request: "Deploy request", sub: "Release 4.12", initials: "DO", owner: "Daniel Okafor", team: "SRE", status: "Pending", tone: "warning", age: 3, seats: 12, update: "Two checks running", region: "ap-south-1" },
	{ id: "r2", request: "Access review", sub: "Contractor group", initials: "GK", owner: "Grace Kim", team: "Security", status: "Approved", tone: "success", age: 1, seats: 4, update: "Approved by Security", region: "us-east-1" },
	{ id: "r3", request: "Domain transfer", sub: "northwind.example", initials: "AW", owner: "Adam Woods", team: "Platform", status: "Blocked", tone: "danger", age: 9, seats: 27, update: "Waiting on registrar", region: "eu-west-2" },
	{ id: "r4", request: "Seat increase", sub: "40 → 55 seats", initials: "EP", owner: "Elena Petrova", team: "Finance", status: "Draft", tone: "neutral", age: 2, seats: 8, update: "Sent to Finance", region: "ap-south-1" },
	{ id: "r5", request: "Data export", sub: "Q3 activity", initials: "KC", owner: "Kiara Casmer", team: "Analytics", status: "In review", tone: "accent", age: 5, seats: 19, update: "In review", region: "us-west-2" },
];
const extra: Req = { id: "r6", request: "Key rotation", sub: "Primary cluster", initials: "FA", owner: "Felipe Alfaro", team: "SRE", status: "Pending", tone: "warning", age: 6, seats: 31, update: "Scheduled for Friday", region: "eu-central-1" };

const days = (v: unknown) => `${v}d`;
const columns: EcoTableColumn[] = [
	{ key: "request", label: "Request" },
	{ key: "owner", label: "Owner" },
	{ key: "status", label: "Status" },
	{ key: "age", label: "Age", numeric: true, format: days },
];
const sortColumns: EcoTableColumn[] = [
	{ key: "request", label: "Request", sortable: true },
	{ key: "owner", label: "Owner", sortable: true },
	{ key: "status", label: "Status" },
	{ key: "age", label: "Age", numeric: true, sortable: true, format: days },
];
const wideColumns: EcoTableColumn[] = [
	{ key: "request", label: "Request" },
	{ key: "owner", label: "Owner" },
	{ key: "team", label: "Team" },
	{ key: "status", label: "Status" },
	{ key: "age", label: "Age", numeric: true, format: days },
	{ key: "seats", label: "Seats", numeric: true },
	{ key: "update", label: "Last update" },
	{ key: "region", label: "Region" },
	{ key: "actions", label: "Actions", action: true },
];

const sort = ref<EcoTableSort | null>({ key: "age", dir: "desc" });
const sortText = computed(() =>
	sort.value ? `Sorted by ${sortColumns.find((c) => c.key === sort.value?.key)?.label} (${sort.value.dir === "asc" ? "ascending" : "descending"})` : "Not sorted",
);
const selected = ref<EcoRowKey[]>(["r1", "r3"]);
const many = [...requests, extra, ...requests.map((r) => ({ ...r, id: `${r.id}b` }))];
const empty: Req[] = [];

const basicCode = `<EcoTable :columns="[
    { key: 'request', label: 'Request' },
    { key: 'owner', label: 'Owner' },
    { key: 'status', label: 'Status' },
    { key: 'age', label: 'Age', numeric: true, format: (v) => v + 'd' },
  ]" :rows="requests">
  <template #cell-request="{ row }">
    <span class="table__t">{{ row.request }}</span><span class="table__s">{{ row.sub }}</span>
  </template>
  <template #cell-owner="{ row }">
    <span class="table__cell"><span class="avatar avatar--xs" aria-hidden="true">{{ row.initials }}</span>{{ row.owner }}</span>
  </template>
  <template #cell-status="{ row }">
    <span class="badge" :class="'badge--' + row.tone"><span class="badge__dot" aria-hidden="true"></span>{{ row.status }}</span>
  </template>
</EcoTable>`;
const basicCodeReact = `<EcoTable
  columns={[
    { key: "request", label: "Request" },
    { key: "owner", label: "Owner" },
    { key: "status", label: "Status" },
    { key: "age", label: "Age", numeric: true, format: (v) => v + "d" },
  ]}
  rows={requests}
  renderCell={{
    request: ({ row }) => (
      <><span className="table__t">{row.request}</span><span className="table__s">{row.sub}</span></>
    ),
    owner: ({ row }) => (
      <span className="table__cell"><span className="avatar avatar--xs" aria-hidden="true">{row.initials}</span>{row.owner}</span>
    ),
    status: ({ row }) => (
      <span className={"badge badge--" + row.tone}><span className="badge__dot" aria-hidden="true"></span>{row.status}</span>
    ),
  }}
/>`;
const compactCode = `<EcoTable compact :columns="columns" :rows="requests"> … </EcoTable>`;
const compactCodeReact = `<EcoTable compact columns={columns} rows={requests} renderCell={…} />`;
const sortCode = `<!-- sortable: true on a column; the table sorts its rows unless manual-sort is set -->
<EcoTable v-model:sort="sort" :columns="[
  { key: 'request', label: 'Request', sortable: true },
  { key: 'owner', label: 'Owner', sortable: true },
  { key: 'status', label: 'Status' },
  { key: 'age', label: 'Age', numeric: true, sortable: true, format: (v) => v + 'd' },
]" :rows="requests" />`;
const sortCodeReact = `// sortable: true on a column; the table sorts its rows unless manualSort is set
const [sort, setSort] = useState<EcoTableSort | null>(null);

<EcoTable
  sort={sort}
  onSortChange={setSort}
  columns={[
    { key: "request", label: "Request", sortable: true },
    { key: "owner", label: "Owner", sortable: true },
    { key: "status", label: "Status" },
    { key: "age", label: "Age", numeric: true, sortable: true, format: (v) => v + "d" },
  ]}
  rows={requests}
/>`;
const selCode = `<EcoTable selectable v-model:selected="selected" :columns="columns" :rows="requests" />
<!-- selected: ["r1", "r3"] — the header checkbox goes indeterminate for a partial page -->`;
const selCodeReact = `const [selected, setSelected] = useState<EcoRowKey[]>(["r1", "r3"]);

<EcoTable selectable selected={selected} onSelectedChange={setSelected} columns={columns} rows={requests} />
// selected: ["r1", "r3"] — the header checkbox goes indeterminate for a partial page`;
const stickyCode = `<EcoTable sticky style="max-height: 260px" :columns="columns" :rows="many" />`;
const stickyCodeReact = `<EcoTable sticky style={{ maxHeight: 260 }} columns={columns} rows={many} />`;
const pinCode = `<EcoTable pin-first pin-last row-header :columns="[
    { key: 'request', label: 'Request' },
    { key: 'owner', label: 'Owner' }, { key: 'team', label: 'Team' }, { key: 'status', label: 'Status' },
    { key: 'age', label: 'Age', numeric: true }, { key: 'seats', label: 'Seats', numeric: true },
    { key: 'update', label: 'Last update' }, { key: 'region', label: 'Region' },
    { key: 'actions', label: 'Actions', action: true },
  ]" :rows="requests">
  <template #cell-actions="{ row }">
    <span class="table__act">
      <button class="iconbtn iconbtn--sm" type="button" :aria-label="'Open ' + row.request"><i class="ri-arrow-right-up-line" aria-hidden="true"></i></button>
      <button class="iconbtn iconbtn--sm" type="button" :aria-label="'More actions for ' + row.request" aria-haspopup="menu" aria-expanded="false"><i class="ri-more-2-fill" aria-hidden="true"></i></button>
    </span>
  </template>
</EcoTable>`;
const pinCodeReact = `<EcoTable
  pinFirst
  pinLast
  rowHeader
  columns={[
    { key: "request", label: "Request" },
    { key: "owner", label: "Owner" }, { key: "team", label: "Team" }, { key: "status", label: "Status" },
    { key: "age", label: "Age", numeric: true }, { key: "seats", label: "Seats", numeric: true },
    { key: "update", label: "Last update" }, { key: "region", label: "Region" },
    { key: "actions", label: "Actions", action: true },
  ]}
  rows={requests}
  renderCell={{
    actions: ({ row }) => (
      <span className="table__act">
        <button className="iconbtn iconbtn--sm" type="button" aria-label={"Open " + row.request}><i className="ri-arrow-right-up-line" aria-hidden="true"></i></button>
        <button className="iconbtn iconbtn--sm" type="button" aria-label={"More actions for " + row.request} aria-haspopup="menu" aria-expanded="false"><i className="ri-more-2-fill" aria-hidden="true"></i></button>
      </span>
    ),
  }}
/>`;
const emptyCode = `<EcoTable :columns="columns" :rows="[]">
  <template #empty><p class="caption">No requests yet. New requests appear here as soon as someone files one.</p></template>
</EcoTable>`;
const emptyCodeReact = `<EcoTable
  columns={columns}
  rows={[]}
  empty={<p className="caption">No requests yet. New requests appear here as soon as someone files one.</p>}
/>`;

const props = [
	{ name: "columns", type: "EcoTableColumn[]", description: "{ key, label, numeric?, width?, sortable?, action?, srLabel?, sortValue?, format? }. numeric renders col-num, right-aligned and tabular." },
	{ name: "rows", type: "object[]", description: "Row objects; identity from rowKey." },
	{ name: "rowKey", type: "string | (row) => key", default: '"id"', description: "Row identity for selection and keys." },
	{ name: "#cell-<key> / #head-<key>", type: "{ row, value, index } / { column }", description: "Override a cell or a header." },
	{ name: "compact", type: "boolean", default: "false", description: "Dense rows, for scanning for one row among many." },
	{ name: "sticky", type: "boolean", default: "false", description: "Header stays put while the body scrolls." },
	{ name: "nowrap / fixed", type: "boolean", default: "false", description: "One line per row (table--nowrap), except a cell’s name (table__t) and secondary line (table__s), which wrap inside their column past a measure of about 168px; fixed layout (table--fixedw)." },
	{ name: "pinFirst / pinLast", type: "boolean", default: "false", description: "Freeze the identifying first column and the action column. Only when the table scrolls." },
	{ name: "rowHeader", type: "boolean", default: "false", description: 'First column as th scope="row".' },
	{ name: "selectable", type: "boolean", default: "false", description: "Checkbox column with a select-all header (indeterminate for a partial page)." },
	{ name: "v-model:selected", type: "(string | number)[]", default: "[]", description: "Selected row keys. Selected rows take the violet tint and accent rule." },
	{ name: "v-model:sort", type: '{ key, dir: "asc" | "desc" } | null', default: "null", description: "Header click cycles ascending → descending → off; aria-sort marks the sorted column." },
	{ name: "manualSort", type: "boolean", default: "false", description: "Leave rows in the given order (server-side sorting); still emits update:sort.", react: { description: "Leave rows in the given order (server-side sorting); still calls onSortChange." } },
	{ name: "loading", type: "boolean", default: "false", description: "Skeleton rows and aria-busy." },
	{ name: "caption", type: "string", description: "Visually hidden caption." },
	{ name: "fill", type: "boolean", default: "false", description: "Grow the scroll area to the bottom of the window when the page is short, for a screen that only shows this table." },
	{ name: "scrollLabel", type: "string", default: '"Table"', description: "Name of the scroll area when there is no caption. While the table scrolls, its wrapper is a tab stop, so the arrow keys scroll it without a mouse." },
	{ name: "#empty", type: "—", description: "Shown in a full-width row when there are no rows. Say how rows will arrive." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Table"
		summary="The base table: a header, hairline-separated rows, figure columns, sorting, selection, a sticky header and frozen columns."
		:components="['EcoTable']"
	>
		<DemoBlock title="Table" description="Keep the identifying column first with a subtitle; put figures in a numeric column. Never stripe." :code="basicCode" :react="basicCodeReact" column>
			<EcoTable :columns="columns" :rows="requests">
				<template #cell-request="{ row }"><span class="table__t">{{ row.request }}</span><span class="table__s">{{ row.sub }}</span></template>
				<template #cell-owner="{ row }"><span class="table__cell"><span class="avatar avatar--xs" aria-hidden="true">{{ row.initials }}</span>{{ row.owner }}</span></template>
				<template #cell-status="{ row }"><span class="badge" :class="`badge--${row.tone}`"><span class="badge__dot" aria-hidden="true"></span>{{ row.status }}</span></template>
			</EcoTable>
		</DemoBlock>

		<DemoBlock title="Compact" description="For dense review work, offered as the reader’s choice." :code="compactCode" :react="compactCodeReact" column>
			<EcoTable compact :columns="columns" :rows="requests.slice(0, 4)">
				<template #cell-request="{ row }"><span class="table__t">{{ row.request }}</span><span class="table__s">{{ row.sub }}</span></template>
				<template #cell-owner="{ row }"><span class="table__cell"><span class="avatar avatar--xs" aria-hidden="true">{{ row.initials }}</span>{{ row.owner }}</span></template>
				<template #cell-status="{ row }"><span class="badge" :class="`badge--${row.tone}`"><span class="badge__dot" aria-hidden="true"></span>{{ row.status }}</span></template>
			</EcoTable>
		</DemoBlock>

		<DemoBlock title="Sortable" description="Click a header: ascending, descending, then off. Only the sorted column shows its arrow." :code="sortCode" :react="sortCodeReact" column>
			<EcoTable v-model:sort="sort" :columns="sortColumns" :rows="requests">
				<template #cell-request="{ row }"><span class="table__t">{{ row.request }}</span><span class="table__s">{{ row.sub }}</span></template>
				<template #cell-status="{ row }"><span class="badge" :class="`badge--${row.tone}`"><span class="badge__dot" aria-hidden="true"></span>{{ row.status }}</span></template>
			</EcoTable>
			<p class="caption" aria-live="polite">{{ sortText }}</p>
		</DemoBlock>

		<DemoBlock title="Selectable" description="Check rows, or the header to select the page. With some rows checked the header box is indeterminate." :code="selCode" :react="selCodeReact" column>
			<EcoTable v-model:selected="selected" selectable :columns="columns" :rows="requests" :row-label="(r) => r.request">
				<template #cell-request="{ row }"><span class="table__t">{{ row.request }}</span><span class="table__s">{{ row.sub }}</span></template>
				<template #cell-status="{ row }"><span class="badge" :class="`badge--${row.tone}`"><span class="badge__dot" aria-hidden="true"></span>{{ row.status }}</span></template>
			</EcoTable>
			<p class="caption" aria-live="polite">{{ selected.length }} selected: {{ selected.join(", ") || "none" }}</p>
		</DemoBlock>

		<DemoBlock title="Sticky header" description="Whenever the body scrolls, keep the header: a header that scrolls away turns every figure into a guess." :code="stickyCode" :react="stickyCodeReact" column>
			<EcoTable sticky style="max-height: 260px" :columns="columns" :rows="many">
				<template #cell-request="{ row }"><span class="table__t">{{ row.request }}</span><span class="table__s">{{ row.sub }}</span></template>
				<template #cell-status="{ row }"><span class="badge" :class="`badge--${row.tone}`"><span class="badge__dot" aria-hidden="true"></span>{{ row.status }}</span></template>
			</EcoTable>
		</DemoBlock>

		<DemoBlock
			title="Frozen first and last columns"
			description="A wide table scrolls sideways with the row’s name frozen at the left and its actions at the right. Never pin a middle column."
			:code="pinCode" :react="pinCodeReact"
			column
		>
			<div style="width: 900px; max-width: 100%">
				<EcoTable pin-first pin-last row-header :columns="wideColumns" :rows="[...requests, extra]">
					<template #cell-request="{ row }"><span class="table__t">{{ row.request }}</span><span class="table__s">{{ row.sub }}</span></template>
					<template #cell-owner="{ row }"><span class="table__cell"><span class="avatar avatar--xs" aria-hidden="true">{{ row.initials }}</span>{{ row.owner }}</span></template>
					<template #cell-status="{ row }"><span class="badge" :class="`badge--${row.tone}`"><span class="badge__dot" aria-hidden="true"></span>{{ row.status }}</span></template>
					<template #cell-actions="{ row }">
						<span class="table__act">
							<button class="iconbtn iconbtn--sm" type="button" :aria-label="`Open ${row.request}`"><i class="ri-arrow-right-up-line" aria-hidden="true"></i></button>
							<button class="iconbtn iconbtn--sm" type="button" :aria-label="`More actions for ${row.request}`" aria-haspopup="menu" aria-expanded="false"><i class="ri-more-2-fill" aria-hidden="true"></i></button>
						</span>
					</template>
				</EcoTable>
			</div>
		</DemoBlock>

		<DemoBlock title="Empty" description="With no rows, the #empty slot fills a full-width row. Say what will fill it." :code="emptyCode" :react="emptyCodeReact" column>
			<EcoTable :columns="columns" :rows="empty">
				<template #empty><p class="caption">No requests yet. New requests appear here as soon as someone files one.</p></template>
			</EcoTable>
		</DemoBlock>

		<PropsTable :rows="props" />
	</DocPage>
</template>
