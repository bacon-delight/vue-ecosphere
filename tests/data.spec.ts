import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import EcoTable from "../src/lib/components/data/EcoTable.vue";
import EcoListRow from "../src/lib/components/data/EcoListRow.vue";
import EcoTreeView from "../src/lib/components/data/EcoTreeView.vue";
import type { EcoTableColumn, EcoTableSort, EcoTreeNode } from "../src/lib/components/data/types";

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
