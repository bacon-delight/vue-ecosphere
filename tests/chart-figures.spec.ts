import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { mount } from "@vue/test-utils";
import { EcoBarChart, EcoLineChart } from "../src/lib";
import { barsEnd, endRoom, spreadLabels } from "../src/lib/components/charts/utils";

/* jsdom has no text layout: every character is 7 units wide here. */
const proto = SVGElement.prototype as unknown as {
	getComputedTextLength?: () => number;
};
beforeEach(() => {
	proto.getComputedTextLength = function (this: SVGElement) {
		return [...(this.textContent ?? "")].length * 7;
	};
});
afterEach(() => {
	delete proto.getComputedTextLength;
});

const show = async (chart: unknown, props: Record<string, unknown>) => {
	const w = mount(
		chart as never,
		{ props, attachTo: document.body } as never,
	) as ReturnType<typeof mount>;
	await nextTick();
	await nextTick();
	return w;
};

describe("barsEnd: how far the scale of horizontal bars reaches", () => {
	it("keeps 40 units after the longest bar while every figure fits there", () => {
		expect(barsEnd(554, 132, [31, 7], [32, 7], 31)).toBe(514);
		// A wide figure on a short bar has room of its own.
		expect(barsEnd(554, 132, [100, 1], [21, 90], 100)).toBe(514);
		// Not measured (on the server).
		expect(barsEnd(554, 132, [12500000], [0], 12500000)).toBe(514);
	});
	it("leaves room for the widest figure once one would cross the edge", () => {
		expect(barsEnd(554, 132, [12500000, 7], [70, 7], 12500000)).toBe(476);
		expect(barsEnd(285, 132, [12500000], [62.4], 12500000)).toBe(214);
		// A target past every bar gives a long bar the room it needs.
		expect(barsEnd(554, 132, [31], [70], 62)).toBe(514);
	});
	it("never ends before the bars start", () => {
		expect(barsEnd(230, 132, [5], [112], 5)).toBe(132);
	});
});

describe("EcoBarChart, horizontal: wide figures", () => {
	const props = {
		form: "horizontal",
		width: 285,
		labels: ["A", "B", "C"],
		data: [1234567890.12, 12500000, 7],
	};
	const ends = (w: ReturnType<typeof mount>) =>
		w
			.findAll("text.barval")
			.map((t) => Number(t.attributes("x")) + t.text().length * 7);

	it.each([
		["plain", {}],
		[
			"with a unit",
			{ valueFormat: (v: number) => `${v.toLocaleString("en-US")}%` },
		],
		[
			"as a currency",
			{ valueFormat: (v: number) => `₹${v.toLocaleString("en-IN")}` },
		],
	])("%s: every figure ends inside the chart", async (_n, more) => {
		const w = await show(EcoBarChart, { ...props, width: 375, ...more });
		for (const end of ends(w)) expect(end).toBeLessThanOrEqual(375);
		// The names' column and the rows stay where they were.
		expect(w.get("line.ax--strong").attributes("x1")).toBe("132");
		expect(
			w
				.findAll("text.barname")
				.map((t) => [t.attributes("x"), t.attributes("y")]),
		).toEqual([
			["120.0", "25.0"],
			["120.0", "59.0"],
			["120.0", "93.0"],
		]);
	});

	it("takes the room from the bars", async () => {
		const w = await show(EcoBarChart, {
			...props,
			width: 554,
			data: [12500000, 6250000, 7],
		});
		// "12,500,000" is 70 units: the longest bar ends at 554 - 8 - 70.
		expect(w.findAll("text.barval")[0].attributes("x")).toBe("484.0");
		expect(w.findAll("text.barval")[1].attributes("x")).toBe("312.0");
	});
});

describe("spreadLabels", () => {
	it("leaves figures that are a line apart", () => {
		expect(spreadLabels([20, 34, 100.3], 14, 14, 212)).toEqual([
			20, 34, 100.3,
		]);
	});
	it("moves colliding figures apart around their ends, in order", () => {
		expect(spreadLabels([108, 100], 14, 14, 212)).toEqual([111, 97]);
		expect(spreadLabels([50, 50], 14, 14, 212)).toEqual([43, 57]);
		// One group pushed into the next joins it.
		expect(spreadLabels([100, 101, 102, 120], 14, 14, 212)).toEqual([
			84.75, 98.75, 112.75, 126.75,
		]);
	});
	it("keeps them inside the plot", () => {
		expect(spreadLabels([14, 15, 16], 14, 14, 212)).toEqual([14, 28, 42]);
		expect(spreadLabels([212, 212], 14, 14, 212)).toEqual([198, 212]);
	});
	it("says when they cannot all be held apart", () => {
		expect(spreadLabels([1, 1, 1], 14, 0, 28)).toEqual([0, 14, 28]);
		expect(spreadLabels([1, 1, 1, 1], 14, 0, 28)).toBeNull();
	});
});

describe("EcoLineChart: end figures", () => {
	const labels = ["Apr", "May", "Jun"];
	const series = (...ends: (number | null)[]) =>
		ends.map((v, j) => ({ name: `S${j}`, values: [100, 100, v] }));
	const figures = (w: ReturnType<typeof mount>) =>
		w
			.findAll("text.mk-val")
			.map((t) => ({ text: t.text(), y: Number(t.attributes("y")) }));
	const apart = (list: { y: number }[]) => {
		const ys = list.map((f) => f.y).sort((a, b) => a - b);
		ys.slice(1).forEach((y, i) =>
			expect(y - ys[i]).toBeGreaterThanOrEqual(13.9),
		);
		return ys;
	};

	it("never prints one over another, and keeps the order of the values", async () => {
		const got = figures(
			await show(EcoLineChart, {
				labels,
				width: 640,
				series: series(90, 88, 83, 95),
			}),
		);
		apart(got);
		expect([...got].sort((a, b) => a.y - b.y).map((f) => f.text)).toEqual([
			"95",
			"90",
			"88",
			"83",
		]);
	});

	it("puts equal values one under the other, inside the plot", async () => {
		const got = figures(
			await show(EcoLineChart, {
				labels,
				width: 640,
				series: series(100, 100, 0, 0),
			}),
		);
		const ys = apart(got);
		// The plot runs from 14 to 212; a figure's baseline is 4 under its middle.
		expect(ys[0]).toBe(18);
		expect(ys[3]).toBe(216);
	});

	it("leaves out every figure when there are too many for the height", async () => {
		const many = series(90, 89, 88, 87);
		const w = await show(EcoLineChart, {
			labels,
			width: 640,
			height: 80,
			series: many,
			endLabels: true,
		});
		expect(figures(w)).toEqual([]);
		expect(w.findAll(".legend__n").map((n) => n.text())).toEqual([
			"90",
			"89",
			"88",
			"87",
		]);
	});

	it("leaves a series that ends before the last period where its line ends", async () => {
		const got = figures(
			await show(EcoLineChart, {
				labels,
				width: 640,
				series: [
					...series(90),
					{ name: "Gap", values: [100, 90, null] },
				],
			}),
		);
		expect(got.map((f) => f.y)).toEqual([37.8, 37.8]);
	});
});

describe("endRoom: the space right of a line chart's plot", () => {
	const last = (...widths: number[]) => widths.map((width) => ({ at: 1, width }));
	it("stays 54 while every figure fits the 44 units there", () => {
		expect(endRoom(596, last(21, 44))).toBe(54);
		expect(endRoom(596, last(0))).toBe(54);
		expect(endRoom(596, [])).toBe(54);
		// A series that ends half way along has the rest of the plot for its figure.
		expect(endRoom(596, [{ at: 0.5, width: 200 }])).toBe(54);
	});
	it("grows to hold the widest figure, 10 units past the last point", () => {
		expect(endRoom(596, last(44.2))).toBe(55);
		expect(endRoom(596, last(21, 70))).toBe(80);
		expect(endRoom(596, [{ at: 0.5, width: 320 }])).toBe(64);
	});
	it("gives up when the plot would keep less than half the width", () => {
		expect(endRoom(596, last(288))).toBe(298);
		expect(endRoom(596, last(289))).toBeNull();
		expect(endRoom(100, [{ at: 0, width: 91 }])).toBeNull();
	});
});

describe("EcoLineChart: wide end figures", () => {
	const labels = ["Apr", "May", "Jun"];
	const props = (end: number, more = {}) => ({ labels, width: 640, series: [{ name: "a", values: [1, 2, end] }], ...more });
	const x = (w: ReturnType<typeof mount>) => w.findAll("text.mk-val").map((t) => Number(t.attributes("x")));
	const plotEnd = (w: ReturnType<typeof mount>) => Number(w.get("line.ax--strong").attributes("x2"));

	it("moves the plot's end in only for a figure that does not fit, and drops one that never could", async () => {
		const small = await show(EcoLineChart, props(90));
		expect([plotEnd(small), ...x(small)]).toEqual([586, 596]);
		// "12,500,000" is 70 units: it ends on the chart's edge.
		const wide = await show(EcoLineChart, props(12500000));
		expect([plotEnd(wide), ...x(wide)]).toEqual([560, 570]);
		const absurd = await show(EcoLineChart, props(2, { valueFormat: (v: number) => "figure ".repeat(9) + v }));
		expect(x(absurd)).toEqual([]);
		expect(plotEnd(absurd)).toBe(586);
	});
});
