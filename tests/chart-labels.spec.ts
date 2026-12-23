import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { mount } from "@vue/test-utils";
import { EcoBarChart, EcoLineChart } from "../src/lib";

/* jsdom has no text layout: every character is 7 units wide here. */
const proto = SVGElement.prototype as unknown as { getComputedTextLength?: () => number };
beforeEach(() => {
	proto.getComputedTextLength = function (this: SVGElement) {
		return [...(this.textContent ?? "")].length * 7;
	};
});
afterEach(() => {
	delete proto.getComputedTextLength;
});

const show = async (chart: unknown, props: Record<string, unknown>) => {
	const w = mount(chart as never, { props, attachTo: document.body } as never) as ReturnType<typeof mount>;
	await nextTick();
	return w;
};
const markup = (w: { html: () => string }) => w.html().replace(/\s*<!--v-if-->/g, "").replace(/-v-\d+/g, "");

describe("charts whose text fits", () => {
	const months = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];
	const line = (labels: string[], width: number) => ({ labels, width, series: [{ name: "Present", values: labels.map((_, i) => 60 + i) }] });
	it.each([
		// 17 characters, 119 of the 120 units a name has.
		["horizontal bars", EcoBarChart, { form: "horizontal", width: 554, labels: ["Site reliability", "Platform services"], data: [31, 27] }],
		["columns", EcoBarChart, { width: 900, labels: months, data: [38, 44, 41, 52, 58, 66, 61, 71] }],
		["a line", EcoLineChart, line(months, 640)],
		["a line thinned at 44 units", EcoLineChart, line(months, 320)],
		["a line with a gap and no lone value", EcoLineChart, { labels: months, width: 640, series: [{ name: "Present", values: [60, 61, null, 63, 64, null, 66, 67] }] }],
		["two long names far apart", EcoLineChart, line(["Autumn term", "Spring term"], 640)],
	])("%s: the markup is the one recorded before this change", async (_n, chart, props) => {
		expect(markup(await show(chart, props))).toMatchSnapshot();
	});
});

describe("EcoBarChart, horizontal: long names", () => {
	const long = "Bachelor of Commerce, second year"; // 33 characters, 231 units
	const props = { form: "horizontal", width: 554, labels: [long, "8-B"], data: [31, 27] };
	const names = (w: ReturnType<typeof mount>) => w.findAll("text.barname").map((t) => t.text());

	it("cuts a name to its room with an ellipsis, and leaves the others", async () => {
		// Room: 132 less the 12 before the bars, so 17 characters with the ellipsis.
		expect(names(await show(EcoBarChart, props))).toEqual(["Bachelor of Comm…", "8-B"]);
		expect(names(await show(EcoBarChart, { ...props, nameWidth: 260 }))).toEqual([long, "8-B"]);
	});

	it("keeps the full name in the row's label and in the tooltip, on focus and on hover", async () => {
		const w = await show(EcoBarChart, props);
		const row = w.findAll("rect.hit")[0];
		expect(row.attributes("aria-label")).toContain(long);
		for (const on of ["focus", "pointerenter"]) {
			await row.trigger(on);
			expect(w.get(".ctip__t").text()).toBe(long);
			await row.trigger("pointerleave");
		}
	});

	it("does not cut inside a character made of several code points", async () => {
		const w = await show(EcoBarChart, { ...props, nameWidth: 40, labels: ["कि".repeat(10), "8-B"] });
		// 28 units: three code points and the ellipsis would fit, but would tear the second vowel sign off.
		expect(names(w)[0]).toBe("कि…");
	});
});

describe("EcoLineChart: long axis names", () => {
	const names = ["Class 8-A Mathematics", "Class 8-B Mathematics", "Class 8-C Mathematics", "Class 8-D Mathematics", "Class 8-E Mathematics"];
	const props = { labels: names, width: 338, series: [{ name: "Average", values: [61, 64, 58, 70, 66] }] };
	const boxes = (w: ReturnType<typeof mount>) =>
		w.findAll("text.ax__t--x").map((t) => {
			const half = (t.text().length * 7) / 2;
			return { text: t.text(), from: Number(t.attributes("x")) - half, to: Number(t.attributes("x")) + half };
		});

	it("never lets two names touch or leave the frame, and still names the latest point", async () => {
		const shown = boxes(await show(EcoLineChart, props));
		expect(shown.length).toBeGreaterThan(1);
		shown.slice(1).forEach((b, i) => expect(b.from - shown[i].to).toBeGreaterThanOrEqual(4));
		expect(shown[0].from).toBeGreaterThanOrEqual(0);
		expect(shown[shown.length - 1].to).toBeLessThanOrEqual(338);
		for (const b of shown) expect(b.text).toMatch(/^Class 8.*…$/);
	});

	it("thins names that would be readable whole instead of cutting them", async () => {
		const labels = ["Mar 2026", "Apr 2026", "May 2026", "Jun 2026", "Jul 2026", "Aug 2026"];
		const w = await show(EcoLineChart, { labels, width: 338, series: [{ name: "Average", values: [1, 2, 3, 4, 5, 6] }] });
		expect(boxes(w).map((b) => b.text)).toEqual(["Apr 2026", "Jun 2026", "Aug 2026"]);
	});

	it("cuts a single name wider than the chart", async () => {
		const w = await show(EcoLineChart, { labels: ["Mathematics ".repeat(6).trim()], width: 338, series: [{ name: "Average", values: [61] }] });
		const [only] = boxes(w);
		expect(only.text).toMatch(/^Mathem.*…$/);
		expect(only.from).toBeGreaterThanOrEqual(0);
		expect(only.to).toBeLessThanOrEqual(338);
	});

	it("keeps every full name in the hit labels and the tooltip", async () => {
		const w = await show(EcoLineChart, props);
		const hits = w.findAll("rect.mk-hit");
		expect(hits.map((r) => r.attributes("aria-label")!.split(":")[0])).toEqual(names);
		await hits[1].trigger("focus");
		expect(w.get(".ctip__t").text()).toBe(names[1]);
	});
});

describe("EcoLineChart: a value between two gaps", () => {
	it("is drawn as a point, once, and values on a line are not", async () => {
		const values = [60, 61, null, 63, null, 65, null, 67];
		const w = await show(EcoLineChart, { labels: values.map((_, i) => `W${i + 1}`), width: 640, series: [{ name: "Present", values }] });
		const hit = (i: number) => w.findAll("rect.mk-hit")[i];
		const centre = (i: number) => Number(hit(i).attributes("x")) + Number(hit(i).attributes("width")) / 2;
		const dots = w.findAll("circle.mk-dot").map((c) => Number(c.attributes("cx"))).sort((a, b) => a - b);
		// The two lone values, and the end dot the last value has always had.
		expect(dots).toHaveLength(3);
		[3, 5].forEach((i, k) => expect(dots[k]).toBeCloseTo(centre(i), 0));
	});
});
