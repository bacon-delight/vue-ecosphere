import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick, ref, type Ref } from "vue";
import { EcoBarChart, EcoDonutChart, EcoFadeIn, EcoLineChart } from "../src/lib";
import { FIRST_SHOW_MS, useFirstShow } from "../src/lib/composables/useFirstShow";

const css = readFileSync("src/lib/styles/ecosphere.css", "utf8");
beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("EcoFadeIn", () => {
	const slots = { default: "<p>One</p><p>Two</p>" };

	it("fades what it holds once: the state goes, so showing it again does not replay", async () => {
		const w = mount(EcoFadeIn, { slots });
		expect(w.classes()).toEqual(["fadein", "is-fading"]);
		expect(w.findAll(".fadein > p")).toHaveLength(2);
		await vi.advanceTimersByTimeAsync(2000);
		expect(w.classes()).toEqual(["fadein"]);
	});

	it("shows everything at once with on=false, also when `on` comes later", async () => {
		const w = mount(EcoFadeIn, { props: { on: false }, slots });
		expect(w.classes()).toEqual(["fadein"]);
		await w.setProps({ on: true });
		expect(w.classes()).toEqual(["fadein"]);
	});

	it("animates only where motion is welcome: outside that block nothing hides or delays content", () => {
		const start = css.indexOf("@media (prefers-reduced-motion:no-preference){\n.fadein.is-fading");
		expect(start).toBeGreaterThan(-1);
		const end = css.indexOf("\n}", start);
		const outside = css.slice(0, start) + css.slice(end);
		expect(outside).not.toMatch(/\.is-fading/);
		expect(css.slice(start, end)).toContain("backwards");
	});
});

describe("useFirstShow", () => {
	it("holds the state until `ready`, then ends it once and stays ended", async () => {
		const ready = ref(false);
		let shown!: Ref<boolean>;
		const w = mount({
			setup() {
				shown = useFirstShow(() => true, () => ready.value);
				return () => null;
			},
		});
		await vi.advanceTimersByTimeAsync(FIRST_SHOW_MS * 2);
		expect(shown.value).toBe(true);
		ready.value = true;
		await nextTick();
		await vi.advanceTimersByTimeAsync(FIRST_SHOW_MS);
		expect(shown.value).toBe(false);
		ready.value = false;
		await nextTick();
		ready.value = true;
		await nextTick();
		expect(shown.value).toBe(false);
		expect(vi.getTimerCount()).toBe(0);
		w.unmount();
	});

	it("leaves no timer behind when it goes first", () => {
		const w = mount(EcoFadeIn);
		expect(vi.getTimerCount()).toBe(1);
		w.unmount();
		expect(vi.getTimerCount()).toBe(0);
	});
});

describe("charts draw in", () => {
	const labels = ["8-A", "8-B"];
	const cases = [
		["EcoBarChart", EcoBarChart, { labels, data: [92, 88] }],
		["EcoLineChart", EcoLineChart, { labels, series: [{ name: "Present", values: [92, 88] }] }],
		["EcoDonutChart", EcoDonutChart, { data: [{ label: "Pass", value: 9 }, { label: "Fail", value: 1 }] }],
	] as const;

	it.each(cases)("%s: off by default, and once it has drawn its markup is the default one", async (_n, chart, props) => {
		// Ids differ from mount to mount.
		const html = (w: { html: () => string }) => w.html().replace(/\s*<!--v-if-->/g, "").replace(/-v-\d+/g, "");
		const plain = mount(chart as never, { props } as never);
		expect(plain.html()).not.toMatch(/is-drawing|pathlength|<mask|--draw/i);
		const w = mount(chart as never, { props: { ...props, drawIn: true } } as never);
		expect(w.classes()).toContain("is-drawing");
		await vi.advanceTimersByTimeAsync(2000);
		expect(html(w)).toBe(html(plain));
	});

	it.each(cases)("%s: drawIn set after it appeared does nothing", async (_n, chart, props) => {
		const w = mount(chart as never, { props } as never) as ReturnType<typeof mount>;
		await w.setProps({ drawIn: true } as never);
		expect(w.classes()).not.toContain("is-drawing");
	});

	it("a chart that appears empty draws in when its first data arrives", async () => {
		const w = mount(EcoBarChart, { props: { labels, data: [], drawIn: true } });
		await vi.advanceTimersByTimeAsync(5000);
		await w.setProps({ data: [92, 88] });
		expect(w.classes()).toContain("is-drawing");
		await vi.advanceTimersByTimeAsync(2000);
		expect(w.classes()).not.toContain("is-drawing");
	});

	it("bars grow from their own zero line: up from the baseline, across from the names", () => {
		const plot = (form: "columns" | "horizontal") => mount(EcoBarChart, { props: { labels, data: [92, 88], form, drawIn: true } }).get<SVGElement>("svg.plot");
		const origin = (el: SVGElement) => ["--draw-x", "--draw-y"].map((p) => parseFloat(el.style.getPropertyValue(p)));
		expect(origin(plot("columns").element)).toEqual([0, 202]);
		expect(origin(plot("horizontal").element)).toEqual([132, 0]);
		expect(plot("columns").classes()).not.toContain("plot--h");
		expect(plot("horizontal").classes()).toContain("plot--h");
	});

	it("lines are measured as one length and the ring is uncovered by a mask of its own", () => {
		const line = mount(EcoLineChart, { props: { labels, series: [{ name: "Present", values: [92, 88] }], drawIn: true } });
		expect(line.get(".mk-line").attributes("pathLength")).toBe("1");
		const ring = mount(EcoDonutChart, { props: { data: [{ label: "Pass", value: 9 }, { label: "Fail", value: 1 }], drawIn: true } });
		const id = ring.get("mask.donut__draw").attributes("id");
		expect(id).toBeTruthy();
		expect(ring.findAll("svg > g").map((g) => g.attributes("mask"))).toEqual([`url(#${id})`, `url(#${id})`]);
	});

	it("never animates under reduced motion", () => {
		const start = css.indexOf("@media (prefers-reduced-motion:no-preference){\n.chart.is-drawing");
		expect(start).toBeGreaterThan(-1);
		const end = css.indexOf("\n}", start);
		expect(css.slice(0, start) + css.slice(end)).not.toMatch(/\.is-drawing/);
	});
});
