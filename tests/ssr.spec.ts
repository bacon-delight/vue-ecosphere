// @vitest-environment node
/**
 * Every component must render on the server (Advisrly prerenders with vite-ssg): no `document`,
 * `window` or browser-only API may be touched during setup or render. Each `Eco*` export is
 * rendered with `renderToString` in a Node environment, its required props filled from their
 * declared types, plus a few richer fixtures. A new export is covered without editing this file.
 */
import {
	afterEach,
	beforeEach,
	describe,
	expect,
	it,
	vi,
	type MockInstance,
} from "vitest";
import { createSSRApp, h, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import * as lib from "../src/lib";

type Props = Record<string, unknown>;

/** Richer props for components whose required props need more than an empty value. */
const FIXTURES: Record<string, Props> = {
	EcoSelect: {
		label: "Region",
		options: [
			{ label: "Mumbai", value: "ap-south-1" },
			{ label: "Frankfurt", value: "eu-central-1" },
		],
		modelValue: "ap-south-1",
	},
	EcoTabs: {
		items: [
			{ key: "a", label: "Open" },
			{ key: "b", label: "Closed" },
		],
		modelValue: "a",
	},
	EcoDataTable: {
		title: "Requests",
		columns: [
			{ key: "name", label: "Name" },
			{ key: "n", label: "Count", numeric: true },
		],
		rows: [{ id: 1, name: "Alpha", n: 3 }],
	},
	EcoMeter: { value: 42 },
	EcoLineChart: {
		labels: ["Mon", "Tue", "Wed"],
		series: [
			{ name: "Opened", values: [3, 5, 4] },
			{ name: "Closed", values: [2, null, 6] },
		],
	},
	EcoBarChart: { labels: ["Mon", "Tue", "Wed"], data: [3, 5, 4] },
	EcoAreaChart: { labels: ["Mon", "Tue", "Wed"], data: [3, 5, 4] },
	EcoHeatmap: { rows: ["Mon", "Tue"], columns: ["9", "10"], values: [[0, 3], [5, 1]] },
};

/** An empty but valid value for a required prop, from its runtime type. */
function sample(name: string, type: unknown): unknown {
	const t = Array.isArray(type) ? type[0] : type;
	if (t === String) return name === "value" ? "1" : "Sample";
	if (t === Number) return 1;
	if (t === Boolean) return false;
	if (t === Array) return [];
	if (t === Object) return {};
	if (t === Function) return () => "";
	return undefined;
}

function propsFor(name: string, comp: Component): Props {
	const declared =
		(
			comp as {
				props?: Record<string, { type?: unknown; required?: boolean }>;
			}
		).props ?? {};
	const props: Props = {};
	for (const [key, def] of Object.entries(declared)) {
		if (def && typeof def === "object" && def.required)
			props[key] = sample(key, def.type);
	}
	return { ...props, ...FIXTURES[name] };
}

/* Components only: the `Ecosphere` plugin object also starts with "Eco". */
const components = Object.entries(lib).filter(
	([name, value]) =>
		name.startsWith("Eco") &&
		!!value &&
		typeof value === "object" &&
		!("install" in value),
) as [string, Component][];

describe("server rendering", () => {
	let warn: MockInstance<typeof console.warn>;
	beforeEach(() => {
		warn = vi.spyOn(console, "warn").mockImplementation(() => {});
	});
	afterEach(() => warn.mockRestore());

	it("runs without a DOM", () => {
		expect(typeof document).toBe("undefined");
		expect(components.length).toBeGreaterThan(90);
	});

	it.each(components)("%s renders to a string", async (name, comp) => {
		const app = createSSRApp({
			render: () =>
				h(comp, propsFor(name, comp), { default: () => "Content" }),
		});
		const html = await renderToString(app, {});
		expect(typeof html).toBe("string");
		const vueWarnings = warn.mock.calls
			.map((c: unknown[]) => String(c[0]))
			.filter((m: string) => m.includes("[Vue warn]"));
		expect(vueWarnings).toEqual([]);
	});
});
