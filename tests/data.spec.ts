import { describe, expect, it } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { h, nextTick } from "vue";
import EcoTable from "../src/lib/components/data/EcoTable.vue";
import EcoDataTable from "../src/lib/components/data/EcoDataTable.vue";
import EcoListRow from "../src/lib/components/data/EcoListRow.vue";
import EcoTreeView from "../src/lib/components/data/EcoTreeView.vue";
import type { EcoRowKey, EcoTableColumn, EcoTableRow, EcoTableSort, EcoTreeNode } from "../src/lib/components/data/types";

const columns: EcoTableColumn[] = [
	{ key: "name", label: "Request", sortable: true },
	{ key: "age", label: "Age", numeric: true, sortable: true },
];
const rows = [
	{ id: "a", name: "Deploy request", age: 3 },
	{ id: "b", name: "Access review", age: 12 },
	{ id: "c", name: "Key rotation", age: 6 },
];
const firstCol = (w: ReturnType<typeof mount>) => w.findAll("tbody tr").map((tr) => tr.findAll("td")[0]?.text());

describe("EcoTable", () => {
	it("sorts internally and cycles asc → desc → none, setting aria-sort", async () => {
		const w = mount(EcoTable, { props: { columns, rows } });
		const btn = () => w.findAll("th")[1].find("button.sortbtn");
		await btn().trigger("click");
		expect(w.emitted("update:sort")?.[0]).toEqual([{ key: "age", dir: "asc" }]);
		expect(firstCol(w)).toEqual(["Deploy request", "Key rotation", "Access review"]);
		expect(w.findAll("th")[1].attributes("aria-sort")).toBe("ascending");

		await btn().trigger("click");
		expect(firstCol(w)).toEqual(["Access review", "Key rotation", "Deploy request"]);
		expect(w.findAll("th")[1].attributes("aria-sort")).toBe("descending");

		await btn().trigger("click");
		expect(firstCol(w)).toEqual(["Deploy request", "Access review", "Key rotation"]);
		expect(w.findAll("th")[1].attributes("aria-sort")).toBeUndefined();
	});

	it("sorts text with a controlled v-model:sort and leaves rows alone with manualSort", async () => {
		const sort: EcoTableSort = { key: "name", dir: "asc" };
		const w = mount(EcoTable, { props: { columns, rows, sort } });
		expect(firstCol(w)).toEqual(["Access review", "Deploy request", "Key rotation"]);
		await w.setProps({ manualSort: true });
		expect(firstCol(w)).toEqual(["Deploy request", "Access review", "Key rotation"]);
	});

	it("binds v-model:selected and drives the select-all checkbox, including indeterminate", async () => {
		const w = mount(EcoTable, {
			props: {
				columns,
				rows,
				selectable: true,
				selected: [] as (string | number)[],
				"onUpdate:selected": (v: (string | number)[]) => w.setProps({ selected: v }),
			},
		});
		const all = () => w.find("thead input.cbox").element as HTMLInputElement;
		const boxes = () => w.findAll("tbody input.cbox");

		await boxes()[1].setValue(true);
		expect(w.props("selected")).toEqual(["b"]);
		expect(all().indeterminate).toBe(true);
		expect(all().checked).toBe(false);
		expect(w.findAll("tbody tr")[1].classes()).toContain("is-sel");

		await w.find("thead input.cbox").setValue(true);
		expect(w.props("selected")).toEqual(["b", "a", "c"]);
		expect(all().indeterminate).toBe(false);
		expect(all().checked).toBe(true);

		await w.find("thead input.cbox").setValue(false);
		expect(w.props("selected")).toEqual([]);
		expect(boxes()[0].attributes("aria-label")).toBe("Select Deploy request");
	});
});

describe("EcoTable expandable rows", () => {
	const detail = (p: { row: EcoTableRow; index: number }) => h("p", { class: "detail" }, `${p.row.name} #${p.index}`);
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	function mountExpandable(props: Record<string, unknown> = {}, component: any = EcoTable): VueWrapper<any> {
		// eslint-disable-next-line prefer-const, @typescript-eslint/no-explicit-any
		let w: VueWrapper<any>;
		w = mount(component, {
			props: {
				columns,
				rows,
				expandable: true,
				expanded: [] as EcoRowKey[],
				"onUpdate:expanded": (v: EcoRowKey[]) => w.setProps({ expanded: v }),
				...props,
			},
			slots: { expanded: detail },
		});
		return w;
	}
	const bodyRows = (w: VueWrapper) => w.findAll("tbody > tr");

	it("toggles a full-width detail row under its row, with v-model:expanded, events and ARIA", async () => {
		const w = mountExpandable();
		const head = w.findAll("thead th");
		expect(head).toHaveLength(columns.length + 1);
		expect(head[0].classes()).toContain("col-exp");
		expect(head[0].find(".sr").text()).toBe("Details");

		const tog = () => w.findAll("button.table__tog");
		expect(tog()).toHaveLength(3);
		expect(tog()[1].attributes("aria-expanded")).toBe("false");
		expect(tog()[1].attributes("aria-controls")).toBeUndefined();
		expect(tog()[1].attributes("aria-label")).toBe("Show details for Access review");

		await tog()[1].trigger("click");
		expect(w.emitted("update:expanded")?.[0]).toEqual([["b"]]);
		expect(w.emitted("expand")?.[0]).toEqual([rows[1]]);
		const trs = bodyRows(w);
		expect(trs).toHaveLength(4);
		expect(trs[1].classes()).toContain("is-open");
		const det = trs[2];
		expect(det.classes()).toContain("table__detail");
		expect(det.findAll("td")).toHaveLength(1);
		expect(det.get("td").attributes("colspan")).toBe(String(columns.length + 1));
		expect(det.get(".detail").text()).toBe("Access review #1");
		expect(tog()[1].attributes("aria-expanded")).toBe("true");
		expect(tog()[1].attributes("aria-controls")).toBe(det.attributes("id"));
		expect(tog()[1].attributes("aria-label")).toBe("Hide details for Access review");

		await tog()[1].trigger("click");
		expect(w.emitted("collapse")?.[0]).toEqual([rows[1]]);
		expect(w.props("expanded")).toEqual([]);
		expect(bodyRows(w)).toHaveLength(3);

		await w.setProps({ expanded: ["a", "c"] });
		expect(w.findAll("tr.table__detail").map((tr) => tr.text())).toEqual(["Deploy request #0", "Key rotation #2"]);
	});

	it("only rows the expandable function accepts get a toggle; label props take prefixes or functions", async () => {
		const w = mountExpandable({
			expandable: (r: EcoTableRow) => r.age > 4,
			expanded: ["a", "b"],
			expandLabel: "Details zu",
			collapseLabel: (r: EcoTableRow) => `${r.name} schließen`,
			expandColumnLabel: "Mehr",
		});
		const cells = bodyRows(w)
			.filter((tr) => !tr.classes().includes("table__detail"))
			.map((tr) => tr.get("td.col-exp"));
		expect(cells.map((c) => c.find("button").exists())).toEqual([false, true, true]);
		// "a" is listed as expanded but cannot expand, so only "b" opens.
		expect(w.findAll("tr.table__detail")).toHaveLength(1);
		expect(cells[1].get("button").attributes("aria-label")).toBe("Access review schließen");
		expect(cells[2].get("button").attributes("aria-label")).toBe("Details zu Key rotation");
		expect(w.get("thead th.col-exp").text()).toBe("Mehr");
	});

	it("keeps the detail row under its row when sorting", async () => {
		const w = mountExpandable({ expanded: ["b"], sort: { key: "age", dir: "asc" } });
		const trs = bodyRows(w);
		expect(trs.map((tr) => tr.classes().includes("table__detail"))).toEqual([false, false, false, true]);
		expect(trs[2].text()).toContain("Access review");
		expect(trs[3].text()).toBe("Access review #2");
	});

	it("sits after the selection column, keeps pinned offsets and widens loading and empty colspans", async () => {
		const w = mountExpandable({
			selectable: true,
			pinFirst: true,
			expanded: ["a"],
			selected: [] as EcoRowKey[],
			"onUpdate:selected": (v: EcoRowKey[]) => w.setProps({ selected: v }),
		});
		const head = w.findAll("thead th");
		expect(head).toHaveLength(columns.length + 2);
		expect(head[0].classes()).toEqual(expect.arrayContaining(["col-sel", "is-pin"]));
		expect(head[1].classes()).toEqual(expect.arrayContaining(["col-exp", "is-pin", "is-pin--next"]));
		expect(head[2].classes()).toEqual(expect.arrayContaining(["is-pin", "is-pin--next", "is-pin--exp"]));

		const row = bodyRows(w)[0];
		const tds = row.findAll("td");
		expect(tds[0].classes()).toContain("col-sel");
		expect(tds[1].classes()).toContain("col-exp");
		const det = bodyRows(w)[1];
		expect(det.classes()).toContain("table__detail--sel");
		expect(det.get("td").attributes("colspan")).toBe(String(columns.length + 2));

		// Selecting a row leaves its expansion alone, and toggling leaves the selection alone.
		await row.get("input.cbox").setValue(true);
		expect(w.props("selected")).toEqual(["a"]);
		expect(w.props("expanded")).toEqual(["a"]);
		await row.get("button.table__tog").trigger("click");
		expect(w.props("expanded")).toEqual([]);
		expect(w.props("selected")).toEqual(["a"]);

		await w.setProps({ loading: true });
		expect(w.findAll("tbody td").every((td) => td.attributes("colspan") === String(columns.length + 2))).toBe(true);
		expect(w.find("button.table__tog").exists()).toBe(false);
	});

	it("EcoDataTable forwards expandable, v-model:expanded, #expanded and the events", async () => {
		const w = mountExpandable({ title: "Open requests", compact: true, selectable: true }, EcoDataTable);
		expect(w.find("table.table--compact").exists()).toBe(true);
		await w.findAll("button.table__tog")[2].trigger("click");
		expect(w.emitted("update:expanded")?.[0]).toEqual([["c"]]);
		expect(w.emitted("expand")?.[0]).toEqual([rows[2]]);
		expect(w.get("tr.table__detail .detail").text()).toBe("Key rotation #2");
		expect(w.get("tr.table__detail td").attributes("colspan")).toBe(String(columns.length + 2));
		await w.findAll("button.table__tog")[2].trigger("click");
		expect(w.emitted("collapse")?.[0]).toEqual([rows[2]]);

		// The error state replaces the table.
		await w.setProps({ error: "Timed out." });
		expect(w.find("table").exists()).toBe(false);
		expect(w.get("[role='alert']").text()).toContain("Timed out.");
	});

	it("EcoDataTable shows its #empty slot with no rows", () => {
		const w = mount(EcoDataTable, {
			props: { columns, rows: [], expandable: true },
			slots: { empty: () => h("div", { class: "empty" }, "No requests"), expanded: detail },
		});
		expect(w.find("table").exists()).toBe(false);
		expect(w.get(".empty").text()).toBe("No requests");
	});
});

describe("EcoListRow", () => {
	it("emits open on Enter and click, but not from its own buttons", async () => {
		const w = mount(EcoListRow, { props: { title: "Deploy request", subtitle: "Release 4.12", meta: "2:20 PM" } });
		const row = w.find(".listrow");
		expect(row.attributes("role")).toBe("button");
		await row.trigger("keydown", { key: "Enter" });
		expect(w.emitted("open")).toHaveLength(1);
		await row.trigger("click");
		expect(w.emitted("open")).toHaveLength(2);

		await w.find(".listrow__lead").trigger("click");
		expect(w.emitted("update:starred")?.[0]).toEqual([true]);
		await w.find(".listrow__more").trigger("click");
		expect(w.emitted("more")).toHaveLength(1);
		expect(w.emitted("open")).toHaveLength(2);
	});
});

describe("EcoTreeView", () => {
	const nodes: EcoTreeNode[] = [
		{
			id: "leeds",
			label: "Leeds branch",
			meta: "3 depots",
			children: [
				{ id: "central", label: "Leeds Central depot" },
				{ id: "kirkstall", label: "Kirkstall depot" },
			],
		},
		{ id: "york", label: "York branch", meta: "4 depots", hasChildren: true },
	];

	it("expands with ArrowRight, moves into the branch, and collapses with ArrowLeft", async () => {
		const w = mount(EcoTreeView, {
			attachTo: document.body,
			props: {
				nodes,
				selectable: true,
				expanded: [] as string[],
				"onUpdate:expanded": (v: string[]) => w.setProps({ expanded: v }),
			},
		});
		const leeds = () => w.findAll('[role="treeitem"]')[0];
		expect(w.find("ul.tree").attributes("role")).toBe("tree");
		expect(leeds().attributes("tabindex")).toBe("0");
		expect(leeds().attributes("aria-expanded")).toBe("false");

		await leeds().trigger("keydown", { key: "ArrowRight" });
		expect(w.props("expanded")).toEqual(["leeds"]);
		expect(w.emitted("toggle")?.[0]?.[1]).toBe(true);
		expect(leeds().attributes("aria-expanded")).toBe("true");
		expect(w.findAll('[role="treeitem"]')).toHaveLength(4);

		await leeds().trigger("keydown", { key: "ArrowRight" });
		await nextTick();
		const central = w.findAll('[role="treeitem"]')[1];
		expect(central.attributes("tabindex")).toBe("0");
		expect(document.activeElement).toBe(central.element);

		await central.trigger("keydown", { key: "Enter" });
		expect(w.emitted("update:selected")?.[0]).toEqual(["central"]);

		await central.trigger("keydown", { key: "ArrowLeft" });
		await nextTick();
		await leeds().trigger("keydown", { key: "ArrowLeft" });
		expect(w.props("expanded")).toEqual([]);
		expect(leeds().attributes("aria-expanded")).toBe("false");
		w.unmount();
	});

	it("toggles a branch with its disclosure button in navigation mode", async () => {
		const w = mount(EcoTreeView, { props: { nodes, label: "Hierarchy" } });
		const tog = w.find("button.tree__tog");
		expect(tog.attributes("aria-label")).toBe("Expand children for Leeds branch");
		await tog.trigger("click");
		expect(w.emitted("update:expanded")?.[0]).toEqual([["leeds"]]);
	});
});
