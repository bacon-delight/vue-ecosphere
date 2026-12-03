<script setup lang="ts">
import { ref } from "vue";
import { EcoDataTable, EcoTreeTable } from "vue-ecosphere";
import type { EcoTableColumn, EcoTreeTableRow } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const columns: EcoTableColumn[] = [
	{ key: "unit", label: "Unit" },
	{ key: "kind", label: "Kind" },
	{ key: "parent", label: "Parent" },
	{ key: "children", label: "Children", numeric: true },
	{ key: "vehicles", label: "Vehicles", numeric: true, format: (v) => (v as number).toLocaleString("en-US") },
	{ key: "status", label: "Status" },
];
const unit = (id: string, name: string, kind: string, parent: string, children: number, vehicles: number, open = true, extra: Partial<EcoTreeTableRow> = {}): EcoTreeTableRow => ({
	id,
	href: "#",
	cells: { unit: name, kind, parent, children, vehicles, status: open ? "Open" : "Closed" },
	...extra,
});

const rows = ref<EcoTreeTableRow[]>([
	unit("north", "North region", "Region", "Northwind UK", 5, 1240, true, {
		more: { message: "Showing 3 of 5 branches in North region", label: "Show 2 more" },
		children: [
			unit("leeds", "Leeds branch", "Branch", "North region", 3, 258, true, {
				children: [
					unit("lc", "Leeds Central depot", "Depot", "Leeds branch", 0, 96),
					unit("kirk", "Kirkstall depot", "Depot", "Leeds branch", 0, 74),
					unit("morley", "Morley depot", "Depot", "Leeds branch", 0, 88, false),
				],
			}),
			unit("york", "York branch", "Branch", "North region", 4, 268, true, { hasChildren: true }),
			unit("hull", "Hull branch", "Branch", "North region", 2, 141, true, { hasChildren: true }),
		],
	}),
	unit("south", "South region", "Region", "Northwind UK", 60, 1512, true, { hasChildren: true }),
	unit("east", "East region", "Region", "Northwind UK", 0, 0, false),
]);
const expanded = ref<string[]>(["north", "leeds"]);
let hullTries = 0;

function find(list: EcoTreeTableRow[], id: string): EcoTreeTableRow | undefined {
	for (const r of list) {
		if (r.id === id) return r;
		const c = r.children && find(r.children, id);
		if (c) return c;
	}
}
function load(row: EcoTreeTableRow) {
	const r = find(rows.value, row.id);
	if (!r || r.children?.length) return;
	r.state = "loading";
	setTimeout(() => {
		if (r.id === "hull" && hullTries++ === 0) {
			r.state = "error";
			return;
		}
		r.state = undefined;
		const name = String(r.cells.unit);
		if (r.id === "york") r.children = [unit("yc", "York Central depot", "Depot", name, 0, 81), unit("clifton", "Clifton depot", "Depot", name, 0, 64), unit("acomb", "Acomb depot", "Depot", name, 0, 59), unit("heworth", "Heworth depot", "Depot", name, 0, 64)];
		else if (r.id === "hull") r.children = [unit("hc", "Hull Central depot", "Depot", name, 0, 90), unit("hessle", "Hessle depot", "Depot", name, 0, 51)];
		else if (r.id === "south") {
			r.children = [unit("bath", "Bath branch", "Branch", name, 2, 44, true, { hasChildren: true }), unit("bmth", "Bournemouth branch", "Branch", name, 3, 57, true, { hasChildren: true })];
			r.more = { message: "Showing 2 of 60 branches in South region", label: "Show 25 more" };
		} else r.children = [];
	}, 900);
}
function more(row: EcoTreeTableRow) {
	const r = find(rows.value, row.id);
	if (!r?.children) return;
	if (r.id === "north") {
		r.children.push(unit("durham", "Durham branch", "Branch", "North region", 1, 63, true, { state: "empty", stateText: "No child units to show under Durham branch." }), unit("sheffield", "Sheffield branch", "Branch", "North region", 0, 112));
	}
	r.more = undefined;
}

const repeatRows: EcoTreeTableRow[] = [
	unit("west", "West region", "Region", "Northwind UK", 4, 980, true, {
		children: [unit("uk", "Northwind UK", "Organisation", "West region", 3, 3732, true, { hasChildren: true }), unit("west", "West region", "Region", "Northwind UK", 4, 980, true, { hasChildren: true })],
	}),
];
const repeatOpen = ref(["west"]);

const code = `<EcoDataTable title="Organisation units" count="3 regions">
  <EcoTreeTable
    v-model:expanded="expanded"
    caption="Organisation units. A row with a toggle lists its child units directly below it."
    :columns="columns"
    :rows="rows"
    @toggle="(row, open) => open && loadLevel(row)"
    @retry="loadLevel"
    @more="appendPage"
  >
    <template #cell-parent="{ value }"><a class="link" href="#">{{ value }}</a></template>
    <template #cell-status="{ value }">
      <span class="badge" :class="value === 'Open' ? 'badge--accent' : 'badge--neutral'">
        <span class="badge__dot" aria-hidden="true"></span>{{ value }}</span>
    </template>
  </EcoTreeTable>
</EcoDataTable>

// rows: { id, cells: { unit, kind, … }, href?, sub?, children?, hasChildren?,
//         state?: "loading" | "error" | "empty", stateText?, more?: { message, label } }`;
const codeReact = `const [expanded, setExpanded] = useState(["north", "leeds"]);

<EcoDataTable title="Organisation units" count="3 regions">
  <EcoTreeTable
    expanded={expanded}
    onExpandedChange={setExpanded}
    caption="Organisation units. A row with a toggle lists its child units directly below it."
    columns={columns}
    rows={rows}
    onToggle={(row, open) => { if (open) loadLevel(row); }}
    onRetry={loadLevel}
    onMore={appendPage}
    renderCell={{
      parent: ({ value }) => <a className="link" href="#">{String(value)}</a>,
      status: ({ value }) => (
        <span className={value === "Open" ? "badge badge--accent" : "badge badge--neutral"}>
          <span className="badge__dot" aria-hidden="true"></span>{String(value)}</span>
      ),
    }}
  />
</EcoDataTable>

// rows: { id, cells: { unit, kind, … }, href?, sub?, children?, hasChildren?,
//         state?: "loading" | "error" | "empty", stateText?, more?: { message, label } }`;

const props = [
	{ name: "columns", type: "EcoTableColumn[]", description: "The first column is the name cell (th scope=row) with the toggle or spacer." },
	{ name: "rows", type: "EcoTreeTableRow[]", description: "{ id, cells, href?, sub?, children?, hasChildren?, state?, stateText?, more? }. Rows stay flat tr in one tbody." },
	{ name: "v-model:expanded", type: "string[]", default: "[]", description: "Open rows. Keep them in the URL with the rest of the table’s query." },
	{ name: "caption", type: "string", description: "Say that a row with a toggle lists its child units directly below it." },
	{ name: "compact / sticky / nowrap", type: "boolean", default: "false / false / true", description: "Table modifiers." },
	{ name: "repeatText", type: "string", description: "Second line on a row that repeats among its ancestors (no toggle, loop icon)." },
	{ name: "#cell-<key>", type: "{ row, value, depth }", description: "Override a cell." },
	{ name: "#more", type: "{ row }", description: "Replace the “Show more” button, e.g. with a pager--compact." },
	{ name: "@toggle / @retry / @more", type: "(row[, open]) => void", description: "Load a level when it opens, reload a failed level, append the next page." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Tree table"
		summary="Nested rows inside a table: a row with children gets a toggle, and opening it shows that level’s rows beneath it, indented one step per level."
		:components="['EcoTreeTable', 'EcoDataTable']"
	>
		<DemoBlock
			title="Nested rows"
			description="Open York (it loads), Hull (it fails once; Retry) or South region. “Show 2 more” appends to North region, including a level that comes back empty."
			:code="code" :react="codeReact"
			column
		>
			<div style="width: 920px; max-width: 100%">
				<EcoDataTable title="Organisation units" count="3 regions" max-height="none">
					<EcoTreeTable
						v-model:expanded="expanded"
						caption="Organisation units. A row with a toggle lists its child units directly below it."
						:columns="columns"
						:rows="rows"
						@toggle="(row, open) => open && load(row)"
						@retry="load"
						@more="more"
					>
						<template #cell-parent="{ value }"><a class="link" href="#">{{ value }}</a></template>
						<template #cell-status="{ value }">
							<span class="badge" :class="value === 'Open' ? 'badge--accent' : 'badge--neutral'"><span class="badge__dot" aria-hidden="true"></span>{{ value }}</span>
						</template>
					</EcoTreeTable>
					<template #footer>
						<div class="pager pager--bar">
							<p class="pager__c">1–3 of 3 regions</p>
							<nav class="pager__n" aria-label="Organisation units pages">
								<button class="pg" type="button" disabled aria-label="Previous page"><i class="ri-arrow-left-s-line" aria-hidden="true"></i></button>
								<button class="pg on" type="button" aria-current="page">1</button>
								<button class="pg" type="button" disabled aria-label="Next page"><i class="ri-arrow-right-s-line" aria-hidden="true"></i></button>
							</nav>
						</div>
					</template>
				</EcoDataTable>
			</div>
		</DemoBlock>

		<DemoBlock title="A repeated unit" description="A row whose id is already among its ancestors never gets a toggle, so a cycle cannot loop requests." column>
			<div style="width: 920px; max-width: 100%">
				<EcoDataTable title="West region units" max-height="none">
					<EcoTreeTable v-model:expanded="repeatOpen" caption="West region units. A row with a toggle lists its child units directly below it." :columns="columns" :rows="repeatRows">
						<template #cell-parent="{ value }"><a class="link" href="#">{{ value }}</a></template>
						<template #cell-status="{ value }">
							<span class="badge badge--accent"><span class="badge__dot" aria-hidden="true"></span>{{ value }}</span>
						</template>
					</EcoTreeTable>
				</EcoDataTable>
			</div>
		</DemoBlock>

		<PropsTable :rows="props" />
	</DocPage>
</template>
