import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import {
	EcoAreaChart,
	EcoBarChart,
	EcoBarList,
	EcoChartTooltip,
	EcoDivergingBarChart,
	EcoDonutChart,
	EcoHeatmap,
	EcoLineChart,
	EcoPieChart,
	EcoRadarChart,
	EcoStepLineChart,
} from "../src/lib/components/charts";
import {
	barWidth,
	bands,
	columnPath,
	donutPath,
	heatCuts,
	heatStep,
	labelledIndices,
	niceSpan,
	niceStep,
	niceTicks,
	placeTooltip,
	prepareSlices,
	sliceAngles,
	smoothPath,
	stepPath,
	thinByDistance,
	thinEvery,
} from "../src/lib/components/charts/utils";

const months = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];
const received = [210, 248, 232, 301, 288, 344, 362, 410];
const closed = [38, 44, 41, 52, 58, 66, 61, 71];

/** Each cubic of a path made of M and C commands, sampled at 41 points (ends included). */
function curves(d: string): { from: { x: number; y: number }; to: { x: number; y: number }; ys: number[]; xs: number[] }[] {
	const out: { from: { x: number; y: number }; to: { x: number; y: number }; ys: number[]; xs: number[] }[] = [];
	let cur = { x: 0, y: 0 };
	for (const [, cmd, args] of d.matchAll(/([MC])([^MC]*)/g)) {
		const n = args.trim().split(/[\s,]+/).map(Number);
		if (cmd === "M") {
			cur = { x: n[0], y: n[1] };
			continue;
		}
		const [x1, y1, x2, y2, x, y] = n;
		const at = (a: number, b: number, c: number, e: number, t: number) =>
			(1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * e;
		const ts = Array.from({ length: 41 }, (_, k) => k / 40);
		out.push({ from: cur, to: { x, y }, xs: ts.map((t) => at(cur.x, x1, x2, x, t)), ys: ts.map((t) => at(cur.y, y1, y2, y, t)) });
		cur = { x, y };
	}
	return out;
}

describe("chart utils", () => {
	it("picks nice steps of 1, 2, 2.5 or 5 × 10ⁿ", () => {
		expect(niceStep(17.75)).toBe(20);
		expect(niceStep(2.2)).toBe(2.5);
		expect(niceStep(4)).toBe(5);
		expect(niceStep(0.7)).toBe(1);
		expect(niceStep(18725)).toBe(20000);
	});

	it("niceTicks gives about four steps from zero to a nice ceiling", () => {
		expect(niceTicks(71)).toEqual({
			step: 20,
			max: 80,
			ticks: [0, 20, 40, 60, 80],
		});
		expect(niceTicks(74900).ticks).toEqual([0, 20000, 40000, 60000, 80000]);
		expect(niceTicks(0).ticks).toEqual([0, 1]);
	});

	it("niceSpan shares one step above and below zero", () => {
		expect(niceSpan(19400, 12200)).toEqual({
			step: 10000,
			top: 20000,
			bottom: 20000,
		});
		expect(niceSpan(10, 0).bottom).toBe(0);
	});

	it("a bar is 60% of its band and at most 64 units", () => {
		expect(barWidth(110.5)).toBe(64);
		expect(barWidth(106.5)).toBeCloseTo(63.9, 5);
		expect(barWidth(26.33)).toBeCloseTo(15.8, 1);
		expect(barWidth(46.4, 26)).toBe(26);
	});

	it("bands split the plot evenly, one per bar", () => {
		const b = bands(8, 8, 892);
		expect(b.starts).toHaveLength(8);
		expect(b.band).toBeCloseTo(110.5, 5);
		expect(b.centres[0]).toBeCloseTo(63.25, 5);
	});

	it("rounds the data end only", () => {
		expect(columnPath(31.25, 64, 202, 107.8)).toBe(
			"M31.3 202.0V110.8A3.0 3.0 0 0 1 34.3 107.8H92.3A3.0 3.0 0 0 1 95.3 110.8V202.0Z",
		);
	});

	it("thins labels counted back from the latest", () => {
		expect(thinEvery(26.3)).toBe(2);
		expect(thinEvery(110)).toBe(1);
		expect([...labelledIndices(12, 2)].sort((a, b) => a - b)).toEqual([
			1, 3, 5, 7, 9, 11,
		]);
		expect(
			[...thinByDistance([0, 30, 60, 200], 52)].sort((a, b) => a - b),
		).toEqual([0, 2, 3]);
	});

	it("smooths without overshooting: each curve stays between its two points", () => {
		// The Catmull–Rom curve dipped below a run of zeros before a rise, and overshot peaks.
		const series = [
			[0, 0, 0, 0, 5],
			[5, 0, 0, 0, 0],
			[100, 0, 1, 100],
			[210, 248, 232, 301, 288, 344, 362, 410],
			[3, 3, 3],
			[1, 9],
		];
		for (const data of series) {
			const pts = data.map((v, i) => ({ x: 26 + i * 100, y: 200 - v * (data.length > 5 ? 0.4 : 10) }));
			const segs = curves(smoothPath(pts));
			expect(segs).toHaveLength(pts.length - 1);
			segs.forEach((c, i) => {
				expect(c.from).toEqual({ x: Number(pts[i].x.toFixed(1)), y: Number(pts[i].y.toFixed(1)) });
				const lo = Math.min(c.from.y, c.to.y);
				const hi = Math.max(c.from.y, c.to.y);
				for (const y of c.ys) {
					expect(y).toBeGreaterThanOrEqual(lo - 1e-9);
					expect(y).toBeLessThanOrEqual(hi + 1e-9);
				}
				// And it always moves forward in x.
				c.xs.slice(1).forEach((x, k) => expect(x).toBeGreaterThanOrEqual(c.xs[k] - 1e-9));
			});
		}
		expect(smoothPath([])).toBe("");
		expect(smoothPath([{ x: 4, y: 8 }])).toBe("M4.0 8.0");
	});

	it("draws the artifact's smoothed curve and step-after path", () => {
		const d = smoothPath([
			{ x: 26, y: 118.9 },
			{ x: 147.1, y: 103.5 },
			{ x: 268.3, y: 110 },
		]);
		// Monotone: the curve is flat where the line turns (the second point).
		expect(d).toBe(
			"M26.0 118.9C66.4 111.2,106.7 103.5,147.1 103.5C187.5 103.5,227.9 106.8,268.3 110.0",
		);
		expect(
			stepPath([
				{ x: 92, y: 144.2 },
				{ x: 224.3, y: 126.1 },
			]),
		).toBe("M92.0,144.2 H224.3 V126.1");
	});

	it("slice angles sum to 360°", () => {
		const a = sliceAngles([38, 24, 19, 12, 7]);
		expect(a[0].start).toBe(0);
		expect(a[a.length - 1].end).toBeCloseTo(360, 9);
		const sweep = a.reduce((t, s) => t + (s.end - s.start), 0);
		expect(sweep).toBeCloseTo(360, 9);
	});

	it("groups more than six slices into Other, largest first", () => {
		const s = prepareSlices(
			[1, 9, 2, 8, 3, 7, 4].map((v, i) => ({ label: `c${i}`, value: v })),
		);
		expect(s).toHaveLength(6);
		expect(s[0].value).toBe(9);
		expect(s[5]).toMatchObject({ label: "Other", value: 3, cls: "s6" });
		expect(s.reduce((t, x) => t + (x.end - x.start), 0)).toBeCloseTo(
			360,
			9,
		);
	});

	it("places the tooltip beside the mark and inside the frame", () => {
		const frame = { width: 900, height: 234 };
		const card = { width: 220, height: 120 };
		expect(placeTooltip({ x: 100, y: 100, half: 32 }, frame, card)).toEqual(
			{ left: 140, top: 40 },
		);
		// Crosses the right edge → flips to the left of the mark.
		expect(
			placeTooltip({ x: 836.8, y: 26, half: 32 }, frame, card).left,
		).toBe(577);
		// Clamped to the top.
		expect(placeTooltip({ x: 100, y: 10 }, frame, card).top).toBe(0);
	});
});

describe("EcoAreaChart", () => {
	it("renders the preview's SVG structure from data", () => {
		const w = mount(EcoAreaChart, {
			props: {
				labels: months,
				data: received,
				unit: "requests",
				width: 900,
			},
		});
		const svg = w.get("svg");
		expect(svg.classes()).toEqual(
			expect.arrayContaining(["plot", "plot--slot", "s1"]),
		);
		expect(svg.attributes("viewBox")).toBe("0 0 900 250");
		expect(w.findAll("path.area")).toHaveLength(1);
		expect(w.findAll("path.line")).toHaveLength(1);
		expect(w.findAll("circle.dot")).toHaveLength(8);
		const xl = w.findAll("text.xl");
		expect(xl).toHaveLength(8);
		expect(xl[7].classes()).toContain("on");
		expect(xl.slice(0, 7).every((t) => !t.classes().includes("on"))).toBe(
			true,
		);
		// Monotone smoothing: flat at the turn in Apr, where the preview's curve overshot.
		expect(w.get("path.line").attributes("d")).toMatch(
			/^M26\.0 118\.9C66\.4 111\.2,106\.[78] 103\.5,147\.1 103\.5C/,
		);
		expect(w.findAll("circle.dot")[7].attributes()).toMatchObject({
			cx: "874.0",
			cy: "37.9",
		});
		expect(w.findAll("text.tiptxt")[0].text()).toBe("210 requests");
		// The gradient is referenced by a generated id, never hard-coded.
		const id = w.get("linearGradient").attributes("id");
		expect(w.get("path.area").attributes("style")).toMatch(
			new RegExp(`url\\("?#${id}"?\\)`),
		);
		const hit = w.findAll("rect.hit");
		expect(hit).toHaveLength(8);
		expect(hit[0].attributes()).toMatchObject({
			tabindex: "0",
			role: "img",
			"aria-label": "Mar: 210 requests.",
		});
	});

	it("never draws below the baseline or above the highest point", () => {
		// [0, 0, 0, 0, 5] dipped under the zero line between the last two zeros.
		const w = mount(EcoAreaChart, {
			props: { labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], data: [0, 0, 0, 0, 5], width: 900 },
		});
		const base = Number(w.get("line.ax").attributes("y1"));
		const peak = Number(w.findAll("circle.dot")[4].attributes("cy"));
		expect(peak).toBeLessThan(base);
		const ys = curves(w.get("path.line").attributes("d")!).flatMap((c) => c.ys);
		expect(Math.max(...ys)).toBeLessThanOrEqual(base + 1e-9);
		expect(Math.min(...ys)).toBeGreaterThanOrEqual(peak - 1e-9);
		// The area's fill follows the same curve down to the baseline.
		expect(w.get("path.area").attributes("d")).toContain(w.get("path.line").attributes("d")!);
	});

	it("drops the labels in small multiples", () => {
		const w = mount(EcoAreaChart, {
			props: {
				labels: months,
				data: [22, 19, 17, 18, 15, 13, 12, 11],
				small: true,
				title: "Blocked",
				width: 300,
			},
		});
		expect(w.findAll("text.xl")).toHaveLength(0);
		expect(w.get("h3.chart__t").text()).toBe("Blocked");
		expect(w.find(".chart__head").exists()).toBe(false);
	});
});

describe("EcoBarChart", () => {
	it("draws one bar per label, 64 wide, values on the caps, the latest label on", () => {
		const w = mount(EcoBarChart, {
			props: {
				labels: months,
				data: closed,
				width: 900,
				unit: "requests closed",
			},
		});
		const bars = w.findAll("path.bar");
		expect(bars).toHaveLength(8);
		expect(bars[0].attributes("d")).toBe(
			"M31.3 202.0V110.8A3.0 3.0 0 0 1 34.3 107.8H92.3A3.0 3.0 0 0 1 95.3 110.8V202.0Z",
		);
		expect(w.findAll("text.barval").map((t) => t.text())).toEqual(
			closed.map(String),
		);
		expect(w.findAll(".grid")).toHaveLength(0);
		expect(w.findAll("text.xl.on").map((t) => t.text())).toEqual(["Oct"]);
		expect(w.findAll("rect.hit")[1].attributes("aria-label")).toBe(
			"Apr: 44 requests closed, up 6 on Mar.",
		);
		expect(w.get("svg").attributes("role")).toBe("group");
	});

	it("ghost form: a scale, unlabelled caps and a legend from two series", () => {
		const w = mount(EcoBarChart, {
			props: {
				labels: months,
				data: closed,
				ghost: [31, 35, 44, 39, 47, 52, 58, 60],
				form: "ghost",
				width: 900,
			},
		});
		expect(w.findAll("text.ytick").map((t) => t.text())).toEqual([
			"0",
			"20",
			"40",
			"60",
			"80",
		]);
		expect(w.findAll("line.grid")).toHaveLength(4);
		expect(w.findAll("path.ghost")).toHaveLength(8);
		expect(w.findAll("text.barval")).toHaveLength(0);
		expect(w.findAll(".legend__row")).toHaveLength(2);
	});

	it("stacked: one g per slot, only the top segment rounded, a 2px gap", () => {
		const w = mount(EcoBarChart, {
			props: {
				labels: months.slice(0, 2),
				series: [
					{ name: "Replied", values: [21, 25] },
					{ name: "Awaiting review", values: [12, 13] },
					{ name: "Blocked", values: [5, 6] },
				],
				width: 900,
			},
		});
		const pt = w.findAll("g.pt")[0];
		expect(
			pt.findAll("g.s1 path.bar, g.s2 path.bar, g.s3 path.bar"),
		).toHaveLength(3);
		expect(pt.get("g.s1 path").attributes("d")).not.toContain("A");
		expect(pt.get("g.s3 path").attributes("d")).toContain("A");
		expect(w.findAll(".legend__row")).toHaveLength(3);
	});

	it("emphasis with a target: s-rest on the others, one value, the target line", () => {
		const w = mount(EcoBarChart, {
			props: {
				labels: months,
				data: closed,
				form: "emphasis",
				target: 60,
				width: 900,
			},
		});
		expect(w.findAll("g.pt.s-rest")).toHaveLength(7);
		expect(w.findAll("text.barval").map((t) => t.text())).toEqual(["71"]);
		expect(w.get("line.target").attributes("y1")).toBe("53.3");
		expect(w.get("text.targetl").text()).toBe("Target 60");
	});

	it("horizontal: names, values at the end and a vertical zero", () => {
		const w = mount(EcoBarChart, {
			props: {
				labels: ["Site reliability", "Platform services"],
				data: [31, 27],
				form: "horizontal",
				width: 554,
			},
		});
		expect(w.findAll("text.barname").map((t) => t.text())).toEqual([
			"Site reliability",
			"Platform services",
		]);
		expect(w.findAll("text.barval.barval--end")).toHaveLength(2);
		expect(w.get("line.ax--strong").attributes("x1")).toBe("132");
	});

	it("opens the ChartTooltip on focus, dims the others, closes on Escape", async () => {
		const w = mount(EcoBarChart, {
			props: {
				labels: months,
				data: closed,
				width: 900,
				titles: months.map((m) => `${m} 2026`),
			},
		});
		const tip = w.get(".ctip");
		expect(tip.attributes("hidden")).toBeDefined();
		await w.findAll("rect.hit")[3].trigger("focus");
		expect(w.findAll("g.pt")[3].classes()).toContain("on");
		expect(w.get(".ctip").attributes("hidden")).toBeUndefined();
		expect(w.get(".ctip__t").text()).toBe("Jun 2026");
		expect(w.get(".ctip__total").text()).toContain("52");
		expect(w.emitted("active-change")?.[0]).toEqual([3]);
		await w.get(".chart__fig").trigger("keydown", { key: "Escape" });
		expect(w.get(".ctip").attributes("hidden")).toBeDefined();
		expect(w.findAll("g.pt.on")).toHaveLength(0);
	});

	it("shows chart__empty when there is no data", () => {
		const w = mount(EcoBarChart, {
			props: {
				labels: [],
				data: [],
				title: "Revenue",
				emptyTitle: "No revenue recorded yet",
			},
		});
		expect(w.find("svg").exists()).toBe(false);
		expect(w.get(".chart__empty").text()).toContain(
			"No revenue recorded yet",
		);
		expect(w.get(".chart__t").text()).toBe("Revenue");
	});
});

describe("EcoLineChart", () => {
	const series = [
		{ name: "Replied", values: [35, 41, 38, 51, 55, 64, 62, 78] },
		{ name: "Awaiting review", values: [30, 28, 33, 31, 36, 34, 38, 41] },
		{ name: "Blocked", values: [18, 22, 16, 19, 14, 12, 15, 11] },
	];
	it("draws a line, an end dot and an end label per series, with a legend", () => {
		const w = mount(EcoLineChart, {
			props: { labels: months, series, width: 640 },
		});
		expect(w.findAll("polyline.mk-line")).toHaveLength(3);
		expect(w.findAll("text.mk-val--end").map((t) => t.text())).toEqual([
			"78",
			"41",
			"11",
		]);
		expect(w.findAll(".legend__row .legend__key")).toHaveLength(3);
		expect(w.findAll("rect.mk-hit")).toHaveLength(8);
	});
	it("emphasis greys the context and drops its labels", () => {
		const w = mount(EcoLineChart, {
			props: { labels: months, series, emphasis: "Blocked", width: 640 },
		});
		expect(w.findAll('g[style*="text-disabled"]')).toHaveLength(2);
		expect(w.findAll("text.mk-val--end").map((t) => t.text())).toEqual([
			"11",
		]);
	});
});

describe("EcoPieChart and EcoDonutChart", () => {
	const data = [
		{ label: "Replied", value: 38 },
		{ label: "Awaiting review", value: 24 },
		{ label: "Closed", value: 19 },
		{ label: "Blocked", value: 12 },
		{ label: "Draft", value: 7 },
	];
	it("pie: the preview's first wedge, a legend with percentages", () => {
		const w = mount(EcoPieChart, { props: { data } });
		const paths = w.findAll("path.pie__s");
		expect(paths).toHaveLength(5);
		expect(paths[0].attributes("d")).toBe(
			"M110.00 110.00L110.00 6.00A104.00 104.00 0 0 1 181.19 185.81Z",
		);
		expect(w.findAll(".legend__n").map((t) => t.text())).toEqual([
			"38%",
			"24%",
			"19%",
			"12%",
			"7%",
		]);
	});
	it("donut: ring segments and the total in the middle", () => {
		const w = mount(EcoDonutChart, {
			props: { data, centerLabel: "Requests" },
		});
		expect(w.findAll("path.pie__s")[0].attributes("d")).toBe(
			"M110.00 6.00A104.00 104.00 0 0 1 181.19 185.81L156.55 159.57A68.00 68.00 0 0 0 110.00 42.00Z",
		);
		expect(w.get("text.donut__n").text()).toBe("100");
		expect(w.get("text.donut__l").text()).toBe("Requests");
	});
	it("donut: a full ring is two whole circles with no radial edge", () => {
		const d = donutPath(110, 110, 104, 68, 0, 360);
		expect(d).not.toContain("L");
		expect(d.match(/M/g)).toHaveLength(2);
		expect(d.match(/Z/g)).toHaveLength(2);
		expect(d).toBe(
			"M110.00 6.00A104.00 104.00 0 1 1 110.00 214.00A104.00 104.00 0 1 1 110.00 6.00Z" +
				"M110.00 42.00A68.00 68.00 0 1 0 110.00 178.00A68.00 68.00 0 1 0 110.00 42.00Z",
		);
	});
	it("donut: a single slice at 100% renders one path with no radial edge", () => {
		const w = mount(EcoDonutChart, { props: { data: [{ label: "Active", value: 1 }] } });
		const paths = w.findAll("path.pie__s");
		expect(paths).toHaveLength(1);
		expect(paths[0].attributes("d")).not.toContain("L");
	});
	it("empty data shows chart__empty", () => {
		expect(
			mount(EcoDonutChart, { props: { data: [] } })
				.find(".chart__empty")
				.exists(),
		).toBe(true);
	});
});

describe("EcoRadarChart", () => {
	it("draws four rings, a spoke and label per axis, an outline and wash per series", () => {
		const w = mount(EcoRadarChart, {
			props: {
				axes: [
					"Speed",
					"Accuracy",
					"Coverage",
					"Cost",
					"Support",
					"Uptime",
				],
				series: [
					{ name: "This quarter", values: [82, 74, 62, 58, 88, 92] },
					{ name: "Last quarter", values: [66, 70, 50, 64, 72, 84] },
				],
			},
		});
		expect(w.findAll("polygon.radar__web")).toHaveLength(4);
		expect(w.findAll("line.radar__spoke")).toHaveLength(6);
		expect(w.findAll("text.radar__t")[0].attributes()).toMatchObject({
			x: "130.0",
			y: "24.0",
		});
		expect(w.findAll("polygon.radar__area")).toHaveLength(2);
		expect(w.findAll(".legend__row")).toHaveLength(2);
	});
});

describe("EcoStepLineChart", () => {
	it("steps after each change, hollow markers, labels below on a fall", () => {
		const w = mount(EcoStepLineChart, {
			props: {
				width: 900,
				unit: "per unit",
				valueFormat: (v: number) => `$${v.toFixed(2)}`,
				points: [
					{ date: "2021-03-01", value: 10.8 },
					{ date: "2022-01-01", value: 11.4 },
					{ date: "2023-04-01", value: 12.1 },
					{ date: "2023-11-01", value: 11.6 },
				],
			},
		});
		expect(w.get("path.mk-line").attributes("d")).toMatch(
			/^M92\.0,\d+\.\d H\d+\.\d V/,
		);
		expect(w.findAll("circle.mk-dot--hollow")).toHaveLength(4);
		const vals = w.findAll("text.mk-val");
		const dots = w.findAll("circle.mk-dot--hollow");
		expect(Number(vals[3].attributes("y"))).toBeCloseTo(
			Number(dots[3].attributes("cy")) + 20,
			1,
		);
		expect(w.findAll("rect.mk-hit")[1].attributes("aria-label")).toBe(
			"From 1 January 2022: $11.40 per unit, up $0.60 from $10.80.",
		);
		expect(w.findAll("text.ax__t--x")[0].text()).toBe("Mar 2021");
	});
});

describe("EcoDivergingBarChart", () => {
	it("signed ticks, s1 above and s6 below, a 3px stub and the zero line last", () => {
		const w = mount(EcoDivergingBarChart, {
			props: {
				width: 900,
				valueFormat: (v: number) => `$${v.toLocaleString("en-US")}`,
				tickFormat: (v: number) => `$${v / 1000}k`,
				data: [
					{ label: "May", year: 2025, over: 4200, under: 1800 },
					{ label: "Dec", year: 2025, over: 15800, under: 600 },
					{ label: "Jan", year: 2026, over: 19400, under: 12200 },
				],
			},
		});
		expect(w.findAll("text.ytick").map((t) => t.text())).toEqual([
			"−$20k",
			"−$10k",
			"0",
			"+$10k",
			"+$20k",
		]);
		expect(w.findAll("path.bar.s1")).toHaveLength(3);
		expect(w.findAll("path.bar.s6")).toHaveLength(3);
		const stub = w.findAll("path.bar.s6")[1].attributes("d");
		expect(stub).toContain("110.0H");
		const svgKids = w.get("svg").element.children;
		expect(svgKids[svgKids.length - 1].getAttribute("class")).toBe("zero");
		expect(w.findAll("text.xl--yr").map((t) => t.text())).toEqual([
			"2025",
			"2026",
		]);
		expect(w.findAll("rect.hit")[1].attributes("aria-label")).toBe(
			"Dec 2025: $15,800 over budget, $600 under budget.",
		);
	});
});

describe("EcoBarList", () => {
	const items = [
		{
			name: "Kitchenware",
			detail: "412 products · 18,240 orders",
			value: 1.84,
			display: "$1.84M",
			share: "38.2%",
		},
		{
			name: "Outdoor furniture",
			value: 1.12,
			display: "$1.12M",
			share: "23.2%",
		},
		{ name: "Lighting", value: 0.74, display: "$0.74M", share: "15.4%" },
	];
	it("an ordered list with widths scaled to the largest", () => {
		const w = mount(EcoBarList, { props: { items } });
		expect(w.findAll("ol.barlist__list > li.barlist__row")).toHaveLength(3);
		expect(
			w.findAll(".bar > span").map((s) => s.attributes("style")),
		).toEqual(["width: 100%;", "width: 60.9%;", "width: 40.2%;"]);
	});
	it("top N with Show all", async () => {
		const w = mount(EcoBarList, {
			props: { items, limit: 2, noun: "product lines" },
		});
		expect(w.findAll("li[hidden]")).toHaveLength(1);
		const btn = w.get("button.link");
		expect(btn.attributes("aria-expanded")).toBe("false");
		expect(btn.attributes("aria-controls")).toBe(
			w.get("ol").attributes("id"),
		);
		await btn.trigger("click");
		expect(w.findAll("li[hidden]")).toHaveLength(0);
		expect(w.get("button.link").text()).toBe("Show top 2");
	});
	it("empty", () => {
		expect(
			mount(EcoBarList, {
				props: { items: [], emptyText: "No sales recorded." },
			})
				.get(".barlist__empty")
				.text(),
		).toBe("No sales recorded.");
	});
});

describe("EcoHeatmap", () => {
	const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
	const hours = Array.from({ length: 24 }, (_, h) => String(h));
	const grid = (fill: (r: number, c: number) => number) =>
		days.map((_, r) => hours.map((_, c) => fill(r, c)));
	/** The step a cell is drawn in, from its `heatmap__cell--<step>` class. */
	const stepOf = (cls: string[]) => {
		const m = cls.join(" ").match(/\bheatmap__cell--(\d)\b/);
		return m ? Number(m[1]) : null;
	};

	it("renders_rows_by_columns: 7 rows × 24 columns render 168 cells", () => {
		const w = mount(EcoHeatmap, {
			props: { rows: days, columns: hours, values: grid((r, c) => r + c), ariaLabel: "Requests by hour" },
		});
		expect(w.get("[role='grid']").attributes("aria-label")).toBe("Requests by hour");
		expect(w.findAll("[role='row']")).toHaveLength(8);
		expect(w.findAll("[role='gridcell'].heatmap__cell")).toHaveLength(168);
		expect(w.findAll("[role='rowheader']").map((h) => h.text())).toEqual(days);
		expect(w.findAll("[role='columnheader']").map((h) => h.text())).toEqual(hours);
	});

	it("zero_cells_use_empty_step: an all-zero grid gives every cell step 0", () => {
		const w = mount(EcoHeatmap, { props: { rows: days, columns: hours, values: grid(() => 0) } });
		const steps = w.findAll(".heatmap__cell").map((c) => stepOf(c.classes()));
		expect(steps).toHaveLength(168);
		expect(new Set(steps)).toEqual(new Set([0]));
	});

	it("steps_scale_with_values: [[0, 1, 10, 100]] gives four distinct, non-decreasing steps", () => {
		const w = mount(EcoHeatmap, { props: { rows: ["Mon"], columns: ["0", "1", "2", "3"], values: [[0, 1, 10, 100]] } });
		const steps = w.findAll(".heatmap__cell").map((c) => stepOf(c.classes()));
		expect(steps.every((s) => s !== null && s >= 0 && s <= 4)).toBe(true);
		expect(new Set(steps).size).toBe(4);
		expect(steps).toEqual([...(steps as number[])].sort((a, b) => a - b));
		expect(steps[0]).toBe(0);
	});

	it("tied_values_keep_distinct_steps: thirty 1s, five 2s and one 50 take steps 1, 3 and 4", () => {
		const values = [[...Array<number>(30).fill(1), ...Array<number>(5).fill(2), 50]];
		const columns = values[0].map((_, c) => String(c));
		expect(heatCuts(values[0])).toEqual([1.5, 2, 26]);
		const w = mount(EcoHeatmap, { props: { rows: ["Mon"], columns, values } });
		const steps = new Map<number, Set<number | null>>();
		w.findAll(".heatmap__cell").forEach((c, i) => {
			const v = values[0][i];
			steps.set(v, (steps.get(v) ?? new Set()).add(stepOf(c.classes())));
		});
		expect([...steps]).toEqual([
			[1, new Set([1])],
			[2, new Set([3])],
			[50, new Set([4])],
		]);
		// One distinct value above zero, however many cells hold it, is the strongest step.
		expect(heatStep(7, heatCuts([7, 7, 7]))).toBe(4);
		expect(heatStep(7, heatCuts([0, 7]))).toBe(4);
	});

	it("aria_labels: the cell at Fri, 14 reads \"Fri 14: 3 requests\"", () => {
		const w = mount(EcoHeatmap, {
			props: {
				rows: days,
				columns: hours,
				values: grid((r, c) => (r === 4 && c === 14 ? 3 : 0)),
				format: (v: number) => v + " requests",
			},
		});
		const cells = w.findAll(".heatmap__row")[5].findAll("[role='gridcell']");
		expect(cells[14].attributes("aria-label")).toBe("Fri 14: 3 requests");
		expect(w.findAll("[aria-label='Fri 14: 3 requests']")).toHaveLength(1);
	});

	it("ragged_values_warn_not_throw: a short row warns and renders blank cells", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		try {
			const values = grid(() => 1);
			values[2] = values[2].slice(0, 20);
			const w = mount(EcoHeatmap, { props: { rows: days, columns: hours, values } });
			expect(w.findAll(".heatmap__cell")).toHaveLength(168);
			expect(warn).toHaveBeenCalled();
			expect(String(warn.mock.calls[0][0])).toMatch(/^\[vue-ecosphere\] EcoHeatmap: values should be 7 rows × 24 columns/);
			const wed = w.findAll(".heatmap__row")[3].findAll(".heatmap__cell");
			expect(wed.slice(20).map((c) => stepOf(c.classes()))).toEqual([null, null, null, null]);
			expect(wed.slice(20).every((c) => c.classes("heatmap__cell--blank"))).toBe(true);
			expect(wed[19].classes("heatmap__cell--blank")).toBe(false);
		} finally {
			warn.mockRestore();
		}
	});

	it("steps are quartiles of the distinct values above zero; the largest is always step 4", () => {
		expect(heatCuts([0, 1, 10, 100])).toEqual([5.5, 10, 55]);
		expect(heatCuts([0, 0])).toEqual([]);
		const cuts = heatCuts([0, 1, 10, 100]);
		expect([0, 1, 10, 100].map((v) => heatStep(v, cuts))).toEqual([0, 1, 3, 4]);
		expect(heatStep(-3, cuts)).toBe(0);
		expect(heatStep(7, heatCuts([7]))).toBe(4);
		const many = Array.from({ length: 100 }, (_, i) => i + 1);
		const manyCuts = heatCuts(many);
		expect([1, 25, 26, 50, 51, 75, 76, 100].map((v) => heatStep(v, manyCuts))).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
	});

	it("names the grid's column count, a blank cell 'no data', and warns once per shape", async () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		try {
			const w = mount(EcoHeatmap, { props: { rows: ["Mon", "Tue"], columns: ["9", "10", "11"], values: [[1, 2, 3], [4]] } });
			expect(w.get("[role='grid']").attributes("style")).toContain("--heatmap-cols: 3");
			expect(w.get("[role='grid']").attributes("aria-label")).toBe("Heatmap");
			expect(w.findAll(".heatmap__cell--blank").map((c) => c.attributes("aria-label"))).toEqual([
				"Tue 10: no data",
				"Tue 11: no data",
			]);
			expect(warn).toHaveBeenCalledTimes(1);
			await w.setProps({ format: (v: number) => `${v} requests` });
			expect(warn).toHaveBeenCalledTimes(1);
			await w.setProps({ values: [[1, 2, 3], [4, 5, 6]] });
			expect(warn).toHaveBeenCalledTimes(1);
			expect(w.findAll(".heatmap__cell--blank")).toHaveLength(0);
		} finally {
			warn.mockRestore();
		}
	});

	it("is one tab stop: the arrow keys, Home and End move focus, and focus opens the tooltip", async () => {
		const w = mount(EcoHeatmap, {
			attachTo: document.body,
			props: { rows: ["Mon", "Tue"], columns: ["9", "10", "11"], values: [[0, 2, 3], [4, 5, 6]], format: (v: number) => `${v} requests` },
		});
		const cells = () => w.findAll(".heatmap__cell");
		expect(cells().map((c) => c.attributes("tabindex"))).toEqual(["0", "-1", "-1", "-1", "-1", "-1"]);
		expect(w.get(".ctip").attributes("hidden")).toBeDefined();
		await cells()[0].trigger("focus");
		expect(w.get(".ctip").attributes("hidden")).toBeUndefined();
		expect(w.get(".ctip__t").text()).toBe("Mon 9");
		expect(w.get(".ctip__total").text()).toBe("0 requests");
		(cells()[0].element as HTMLElement).focus();
		await cells()[0].trigger("keydown", { key: "ArrowRight" });
		expect(document.activeElement).toBe(cells()[1].element);
		expect(cells().map((c) => c.attributes("tabindex"))).toEqual(["-1", "0", "-1", "-1", "-1", "-1"]);
		expect(w.get(".ctip__t").text()).toBe("Mon 10");
		await cells()[1].trigger("keydown", { key: "ArrowDown" });
		expect(document.activeElement).toBe(cells()[4].element);
		await cells()[4].trigger("keydown", { key: "End" });
		expect(document.activeElement).toBe(cells()[5].element);
		await cells()[5].trigger("keydown", { key: "Home", ctrlKey: true });
		expect(document.activeElement).toBe(cells()[0].element);
		await cells()[0].trigger("keydown", { key: "ArrowUp" });
		expect(document.activeElement).toBe(cells()[0].element);
		await cells()[0].trigger("blur");
		expect(w.get(".ctip").attributes("hidden")).toBeDefined();
		await cells()[2].trigger("pointerenter");
		expect(w.get(".ctip__t").text()).toBe("Mon 11");
		await cells()[2].trigger("pointerleave");
		expect(w.get(".ctip").attributes("hidden")).toBeDefined();
		w.unmount();
	});
});

describe("EcoChartTooltip", () => {
	it("renders the ctip card with keyed rows and closes on Escape", async () => {
		const w = mount(EcoChartTooltip, {
			attachTo: document.body,
			props: {
				open: true,
				title: "October 2026",
				total: "$74,900",
				unit: "total",
				rows: [
					{ label: "Support", value: "$11,600", slot: 3 },
					{ label: "Change", value: "+$3,700" },
				],
			},
		});
		expect(w.attributes("aria-hidden")).toBe("true");
		expect(w.find(".ctip__row.s3 .legend__sw").exists()).toBe(true);
		expect(w.findAll(".ctip__row")[1].find(".legend__sw").exists()).toBe(
			false,
		);
		await nextTick();
		document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
		expect(w.emitted("close")).toHaveLength(1);
		w.unmount();
	});
});

describe("chart docs pages", () => {
	const pages = import.meta.glob<{ default: object }>("../src/docs/pages/charts/*.vue", { eager: true });
	it.each(Object.keys(pages))("%s renders without warnings", (file) => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const w = mount(pages[file].default as never);
		expect(w.find(".chart, .barlist, .ctip").exists()).toBe(true);
		expect(warn.mock.calls.map((c) => String(c[0]))).toEqual([]);
		warn.mockRestore();
		w.unmount();
	});
});

describe("chart fixes (1.2.1)", () => {
	it("measures a chart that mounts empty once its figure appears", async () => {
		const observed: Element[] = [];
		let cb: ResizeObserverCallback | undefined;
		class RO {
			constructor(c: ResizeObserverCallback) {
				cb = c;
			}
			observe(el: Element) {
				observed.push(el);
			}
			unobserve() {}
			disconnect() {}
		}
		vi.stubGlobal("ResizeObserver", RO);
		try {
			const w = mount(EcoLineChart, { props: { labels: [], series: [] } });
			expect(w.find(".chart__fig").exists()).toBe(false);
			await w.setProps({ labels: ["Jan", "Feb"], series: [{ name: "Leads", values: [1, 2] }] });
			await nextTick();
			const fig = w.get(".chart__fig").element;
			expect(observed).toContain(fig);
			cb!([{ contentRect: { width: 320 } } as ResizeObserverEntry], {} as ResizeObserver);
			await nextTick();
			expect(w.get("svg").attributes("viewBox")).toBe("0 0 320 240");
		} finally {
			vi.unstubAllGlobals();
		}
	});

	it("line chart: a series' title names its own last point, and hovering it draws no second dot", async () => {
		const w = mount(EcoLineChart, {
			props: {
				labels: ["Jan", "Feb", "Mar"],
				series: [
					{ name: "Leads", values: [1, 2, 3] },
					{ name: "Wins", values: [1, 2] },
				],
			},
		});
		const groups = w.findAll("g[aria-hidden='true'] > title");
		expect(groups.map((t) => t.text())).toEqual(["Leads — Mar 3", "Wins — Feb 2"]);
		await w.findAll(".mk-hit")[1].trigger("pointerenter");
		const wins = w.findAll("svg > g.s2")[0] ?? w.findAll("svg > g")[2];
		expect(wins.findAll("circle.mk-dot")).toHaveLength(1);
	});

	it("hit areas are one tab stop, moved with the arrow keys", async () => {
		const charts = [
			mount(EcoLineChart, { props: { labels: ["Jan", "Feb", "Mar"], series: [{ name: "Leads", values: [1, 2, 3] }] }, attachTo: document.body }),
			mount(EcoAreaChart, { props: { labels: ["Jan", "Feb", "Mar"], data: [1, 2, 3] }, attachTo: document.body }),
			mount(EcoBarChart, { props: { labels: ["Jan", "Feb", "Mar"], series: [{ name: "Leads", values: [1, 2, 3] }] }, attachTo: document.body }),
			mount(EcoStepLineChart, { props: { points: [{ label: "v1", value: 1 }, { label: "v2", value: 2 }, { label: "v3", value: 3 }] }, attachTo: document.body }),
			mount(EcoDivergingBarChart, { props: { data: [{ label: "Jan", over: 1, under: 2 }, { label: "Feb", over: 2, under: 1 }, { label: "Mar", over: 3, under: 0 }] }, attachTo: document.body }),
		];
		for (const w of charts) {
			const hits = () => w.findAll("rect[tabindex]");
			expect(hits().map((h) => h.attributes("tabindex"))).toEqual(["0", "-1", "-1"]);
			(hits()[0].element as SVGElement).focus();
			await hits()[0].trigger("keydown", { key: "ArrowRight" });
			expect(document.activeElement).toBe(hits()[1].element);
			expect(hits().map((h) => h.attributes("tabindex"))).toEqual(["-1", "0", "-1"]);
			await hits()[1].trigger("keydown", { key: "End" });
			expect(document.activeElement).toBe(hits()[2].element);
			await hits()[2].trigger("keydown", { key: "Home" });
			expect(document.activeElement).toBe(hits()[0].element);
			w.unmount();
		}
	});

	it("legend rows with the same label all render, keyed apart", async () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const w = mount(EcoLineChart, {
			props: {
				labels: ["Jan", "Feb"],
				series: [
					{ name: "North", values: [1, 2] },
					{ name: "North", values: [2, 3] },
					{ name: "South", values: [3, 4] },
				],
			},
		});
		expect(w.findAll(".legend__row")).toHaveLength(3);
		await w.setProps({
			series: [
				{ name: "South", values: [3, 4] },
				{ name: "North", values: [1, 5] },
				{ name: "North", values: [2, 6] },
			],
		});
		expect(w.findAll(".legend__n").map((n) => n.text())).toEqual(["4", "5", "6"]);
		expect(warn.mock.calls.some((c) => String(c[0]).includes("Duplicate keys"))).toBe(false);
		warn.mockRestore();
	});
});
