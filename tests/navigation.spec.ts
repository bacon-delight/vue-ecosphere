import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { createSSRApp, h, nextTick } from "vue";
import { renderToString } from "vue/server-renderer";
import { EcoFilterChips, EcoPagination, EcoTabs } from "../src/lib/components/navigation";
import type { EcoFilter } from "../src/lib/components/navigation/types";

describe("EcoFilterChips", () => {
	const filters: EcoFilter[] = [
		{ key: "age", label: "Age", kind: "range" },
		{ key: "team", label: "Team", options: [{ value: "a", label: "Alpha" }] },
	];

	it("applies a range typed into the number inputs", async () => {
		const w = mount(EcoFilterChips, { props: { filters, modelValue: {} }, attachTo: document.body });
		await w.findAll("button").find((b) => b.text().startsWith("Age"))!.trigger("click");
		await nextTick();
		const [min, max] = w.findAll('input[type="number"]');
		await min.setValue("18");
		await max.setValue("40");
		await w.get("form").trigger("submit");
		expect(w.emitted("change")?.at(-1)).toEqual(["age", { min: 18, max: 40 }]);
		w.unmount();
	});

	it("Clear all reports a change for every filter it clears", async () => {
		const w = mount(EcoFilterChips, { props: { filters, modelValue: { age: { min: 1, max: 2 }, team: ["a"] } } });
		const clearAll = w.findAll("button").find((b) => b.text() === "Clear filters")!;
		await clearAll.trigger("click");
		expect(w.emitted("update:modelValue")?.at(-1)).toEqual([{}]);
		expect(w.emitted("change")).toEqual([
			["age", undefined],
			["team", undefined],
		]);
	});
});

describe("EcoTabs", () => {
	it("only the active tab points aria-controls at the rendered panel", () => {
		const w = mount(EcoTabs, {
			props: { items: [{ key: "a", label: "A" }, { key: "b", label: "B" }], modelValue: "b" },
			slots: { panel: () => "Panel" },
		});
		const [a, b] = w.findAll('[role="tab"]');
		expect(a.attributes("aria-controls")).toBeUndefined();
		const id = b.attributes("aria-controls")!;
		expect(w.get('[role="tabpanel"]').attributes("id")).toBe(id);
	});
});

describe("EcoPagination", () => {
	it("marks the page size with a selected option, not a value attribute on the select", async () => {
		const props = { total: 200, pageSize: 50, pageSizes: [25, 50, 100] };
		const html = await renderToString(createSSRApp({ render: () => h(EcoPagination, props) }));
		const select = html.match(/<select[^>]*>/)![0];
		expect(select).not.toMatch(/\svalue=/);
		expect(html).toMatch(/<option value="50" selected>/);
		const w = mount(EcoPagination, { props });
		expect((w.get("select").element as HTMLSelectElement).value).toBe("50");
	});
});
