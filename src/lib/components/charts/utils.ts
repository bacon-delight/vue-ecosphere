/**
 * Shared geometry and formatting for the chart components. Pure functions, no DOM:
 * nice ticks, the bar width rule, label thinning, bar / curve / step / arc paths, polar points.
 */
import type { ChartAnchor, ChartSlot } from "./types";

/** One decimal, as the artifact writes its coordinates. */
export const r1 = (n: number): string => (Math.round(n * 10) / 10).toFixed(1);
/** Two decimals (arc endpoints). */
export const r2 = (n: number): string => (Math.round(n * 100) / 100).toFixed(2);

export const MINUS = "−";

/** Slot → class: `1` → `s1`, `"rest"` → `s-rest`. */
export function slotClass(slot: ChartSlot | undefined, index = 0): string {
	if (slot === "rest") return "s-rest";
	return `s${slot ?? Math.min(index + 1, 6)}`;
}

/** Plain number, grouped: 18240 → "18,240". */
export const defaultFormat = (v: number): string =>
	v.toLocaleString("en-US", { maximumFractionDigits: 2 });

/** Signed with a true minus: +6, −3, 0. */
export function signed(
	v: number,
	fmt: (n: number) => string = defaultFormat,
): string {
	if (v > 0) return `+${fmt(v)}`;
	if (v < 0) return `${MINUS}${fmt(-v)}`;
	return fmt(0);
}

/** A change and its per cent: "+6 (+16%)", "−$0.50 (−4.1%)". */
export function changeText(
	value: number,
	prev: number,
	fmt: (n: number) => string = defaultFormat,
	pctDigits = 0,
): string {
	const d = value - prev;
	if (!prev) return signed(d, fmt);
	const p = (d / Math.abs(prev)) * 100;
	const pct = signed(Number(p.toFixed(pctDigits)), (n) =>
		n.toFixed(pctDigits),
	);
	return `${signed(d, fmt)} (${pct}%)`;
}

// ---------------------------------------------------------------- scale

/** The smallest "nice" step (1, 2, 2.5 or 5 × 10ⁿ) at or above `raw`. */
export function niceStep(raw: number): number {
	if (!(raw > 0) || !Number.isFinite(raw)) return 1;
	const p = Math.pow(10, Math.floor(Math.log10(raw)));
	for (const m of [1, 2, 2.5, 5, 10]) {
		const s = m * p;
		if (s >= raw - p * 1e-9) return s;
	}
	return 10 * p;
}

/**
 * Ticks from zero to a nice ceiling over `max`, about `steps` steps.
 * niceTicks(71) → { step: 20, max: 80, ticks: [0, 20, 40, 60, 80] }.
 */
export function niceTicks(
	max: number,
	steps = 4,
): { step: number; max: number; ticks: number[] } {
	if (!(max > 0)) return { step: 1, max: 1, ticks: [0, 1] };
	const step = niceStep(max / steps);
	const top = Math.ceil(max / step - 1e-9) * step;
	const ticks: number[] = [];
	for (let v = 0; v <= top + step * 1e-9; v += step)
		ticks.push(Number(v.toPrecision(12)));
	return { step, max: top, ticks };
}

/** A shared signed scale over `-lo … hi` with one nice step for about `steps` steps overall. */
export function niceSpan(
	hi: number,
	lo: number,
	steps = 4,
): { step: number; top: number; bottom: number } {
	const span = Math.max(0, hi) + Math.max(0, lo);
	const step = niceStep(span > 0 ? span / steps : 1);
	return {
		step,
		top: hi > 0 ? Math.ceil(hi / step - 1e-9) * step : 0,
		bottom: lo > 0 ? Math.ceil(lo / step - 1e-9) * step : 0,
	};
}

/** A bar is 60% of its band and at most `max` units wide (64 in BarChart, 26 in DivergingBarChart). */
export function barWidth(band: number, max = 64, ratio = 0.6): number {
	return Math.max(0, Math.min(max, band * ratio));
}

/** Evenly divided bands: start, width and centre of each. */
export function bands(
	n: number,
	x0: number,
	x1: number,
): { band: number; starts: number[]; centres: number[] } {
	const band = n > 0 ? (x1 - x0) / n : 0;
	const starts = Array.from({ length: n }, (_, i) => x0 + i * band);
	return { band, starts, centres: starts.map((s) => s + band / 2) };
}

/** Label every ⌈minGap ÷ band⌉-th period, counted back from the latest so it always shows. */
export function thinEvery(band: number, minGap = 40): number {
	if (!(band > 0)) return 1;
	return Math.max(1, Math.ceil(minGap / band - 1e-9));
}

/** Indices that keep a label when every `every`-th is labelled, counted back from the last. */
export function labelledIndices(n: number, every: number): Set<number> {
	const out = new Set<number>();
	for (let i = n - 1; i >= 0; i -= Math.max(1, every)) out.add(i);
	return out;
}

/**
 * Distance thinning (StepLineChart): keep the first and last; keep a middle label only when it is
 * at least `gap` from the last kept label and from the last point.
 */
export function thinByDistance(xs: number[], gap: number): Set<number> {
	const keep = new Set<number>();
	if (!xs.length) return keep;
	const last = xs.length - 1;
	keep.add(0);
	keep.add(last);
	let prev = xs[0];
	for (let i = 1; i < last; i++) {
		if (xs[i] - prev >= gap && xs[last] - xs[i] >= gap) {
			keep.add(i);
			prev = xs[i];
		}
	}
	return keep;
}

// ---------------------------------------------------------------- text

/** The width of a text in chart units, in the chart's own font; 0 when it cannot be measured. */
export type Measure = (text: string) => number;

/** Whole characters as read (a letter with its vowel sign is one), or code points without `Intl.Segmenter`. */
function characters(text: string): string[] {
	if (typeof Intl === "undefined" || !Intl.Segmenter) return [...text];
	return Array.from(new Intl.Segmenter().segment(text), (s) => s.segment);
}

/** The text when it fits in `room`, otherwise its longest start that fits with "…". */
export function fitText(text: string, room: number, measure: Measure): string {
	if (measure(text) <= room) return text;
	const all = characters(text);
	const cut = (length: number) => `${all.slice(0, length).join("").trimEnd()}…`;
	let lo = 0;
	let hi = all.length - 1;
	while (lo < hi) {
		const mid = Math.ceil((lo + hi) / 2);
		if (measure(cut(mid)) <= room) lo = mid;
		else hi = mid - 1;
	}
	return cut(lo);
}

/**
 * Centred labels at `xs`, moved inside a frame of 0 to `frame`. `fits` says whether those kept at
 * `every` (counted back from the last) are no wider than the frame and at least `gap` apart; the
 * returned `every` is the smallest, from the given one up, where that holds. A width of 0 (not
 * measured) always fits.
 */
export function spaceLabels(
	xs: number[],
	widths: number[],
	frame: number,
	every: number,
	gap = 4,
): { fits: boolean; every: number; xs: number[] } {
	const inside = xs.map((x, i) => (widths[i] ? Math.max(widths[i] / 2, Math.min(x, frame - widths[i] / 2)) : x));
	const holds = (step: number) => {
		const kept = [...labelledIndices(xs.length, step)];
		return kept.every((i, k) => {
			if (widths[i] > frame) return false;
			const next = kept[k - 1];
			if (next === undefined || !widths[i] || !widths[next]) return true;
			return inside[next] - widths[next] / 2 - (inside[i] + widths[i] / 2) >= gap;
		});
	};
	let step = every;
	while (step < xs.length && !holds(step)) step++;
	return { fits: holds(every), every: step, xs: inside };
}

/**
 * Where the longest horizontal bar ends, in a chart `frame` wide whose bars start at `x0` and
 * whose figures sit 8 past each bar: 40 short of the edge while every figure fits, otherwise short
 * by the room the widest figure needs. The bars give up the room, down to nothing.
 * A width of 0 (not measured) always fits.
 */
export function barsEnd(frame: number, x0: number, values: number[], widths: number[], max: number): number {
	const end = frame - 40;
	const k = (end - x0) / max;
	if (values.every((v, i) => x0 + v * k + 8 + widths[i] <= frame)) return end;
	return Math.max(x0, Math.min(end, frame - 8 - Math.ceil(Math.max(0, ...widths))));
}

/**
 * Labels beside points at heights `ys`, at least `gap` apart and each between `lo` and `hi`, in the
 * order of the points (equal heights in the order given) and as near them as that allows: labels
 * that would collide share the move. Returns the heights in the order of `ys`, or null when the
 * space cannot hold them all apart.
 */
export function spreadLabels(ys: number[], gap: number, lo: number, hi: number): number[] | null {
	if ((ys.length - 1) * gap > hi - lo) return null;
	const order = ys.map((_, i) => i).sort((a, b) => ys[a] - ys[b] || a - b);
	/* A run is labels stacked `gap` apart; `sum` is what each of them asks of the run's start. */
	const runs: { size: number; sum: number; start: number }[] = [];
	const place = (size: number, sum: number) => ({ size, sum, start: Math.max(lo, Math.min(sum / size, hi - (size - 1) * gap)) });
	for (const i of order) {
		let run = place(1, ys[i]);
		let prev = runs[runs.length - 1];
		while (prev && prev.start + prev.size * gap > run.start) {
			runs.pop();
			run = place(prev.size + run.size, prev.sum + run.sum - run.size * prev.size * gap);
			prev = runs[runs.length - 1];
		}
		runs.push(run);
	}
	const out = new Array<number>(ys.length);
	let k = 0;
	for (const run of runs) for (let j = 0; j < run.size; j++) out[order[k++]] = run.start + j * gap;
	return out;
}

/**
 * The space right of a line chart's plot, for end figures that start 10 past their points: 54 while
 * every figure fits, otherwise what the widest overrun needs. `span` is the width from the plot's
 * start to the chart's edge; `at` is how far along the plot a figure's point is, 0 to 1. Null when
 * the plot would keep less than half of `span`. A width of 0 (not measured) always fits.
 */
export function endRoom(span: number, figures: { at: number; width: number }[]): number | null {
	let room = 54;
	for (const { at, width } of figures) {
		/* The point is at `at` of `span - room`, so the figure ends inside while this holds. */
		const short = 10 + width - span * (1 - at);
		if (short > room * at) room = at > 0 ? Math.ceil(short / at) : Infinity;
	}
	return room === 54 || room <= span / 2 ? room : null;
}

// ---------------------------------------------------------------- bar paths

/** A column from `base` up to `top`, 3px radius on the top corners only. */
export function columnPath(
	x: number,
	w: number,
	base: number,
	top: number,
	radius = 3,
): string {
	const h = base - top;
	if (h <= 0 || w <= 0) return "";
	const r = Math.min(radius, h, w / 2);
	return (
		`M${r1(x)} ${r1(base)}V${r1(top + r)}` +
		`A${r1(r)} ${r1(r)} 0 0 1 ${r1(x + r)} ${r1(top)}H${r1(x + w - r)}` +
		`A${r1(r)} ${r1(r)} 0 0 1 ${r1(x + w)} ${r1(top + r)}V${r1(base)}Z`
	);
}

/** A bar from `start` down to `end` (below zero), rounded at the bottom only. */
export function columnDownPath(
	x: number,
	w: number,
	start: number,
	end: number,
	radius = 3,
): string {
	const h = end - start;
	if (h <= 0 || w <= 0) return "";
	const r = Math.min(radius, h, w / 2);
	return (
		`M${r1(x)} ${r1(start)}V${r1(end - r)}` +
		`A${r1(r)} ${r1(r)} 0 0 0 ${r1(x + r)} ${r1(end)}H${r1(x + w - r)}` +
		`A${r1(r)} ${r1(r)} 0 0 0 ${r1(x + w)} ${r1(end - r)}V${r1(start)}Z`
	);
}

/** A square stacked segment (every segment but the top one). */
export function segmentPath(
	x: number,
	w: number,
	top: number,
	h: number,
): string {
	if (h <= 0 || w <= 0) return "";
	return `M${r1(x)} ${r1(top)}h${r1(w)}v${r1(h)}h-${r1(w)}Z`;
}

/** A horizontal bar from `x0` to `x1`, rounded on the right end only. */
export function hbarPath(
	x0: number,
	x1: number,
	y: number,
	h: number,
	radius = 3,
): string {
	const w = x1 - x0;
	if (w <= 0 || h <= 0) return "";
	const r = Math.min(radius, w, h / 2);
	return (
		`M${r1(x0)} ${r1(y)}H${r1(x1 - r)}A${r1(r)} ${r1(r)} 0 0 1 ${r1(x1)} ${r1(y + r)}` +
		`V${r1(y + h - r)}A${r1(r)} ${r1(r)} 0 0 1 ${r1(x1 - r)} ${r1(y + h)}H${r1(x0)}Z`
	);
}

// ---------------------------------------------------------------- line paths

export interface Pt {
	x: number;
	y: number;
}

/**
 * The smoothed curve the system's cards draw: monotone cubic interpolation (Fritsch–Carlson, as
 * d3's `curveMonotoneX`), written as cubic Béziers with control points a third of the span away.
 * Each curve stays between its two points: a run of zeros never dips under the baseline and a
 * peak never overshoots its value. Points run left to right.
 */
export function smoothPath(pts: Pt[]): string {
	const n = pts.length;
	if (!n) return "";
	let d = `M${r1(pts[0].x)} ${r1(pts[0].y)}`;
	if (n === 1) return d;
	// The width and slope of each span.
	const h = pts.slice(1).map((p, i) => p.x - pts[i].x);
	const s = h.map((w, i) => (w ? (pts[i + 1].y - pts[i].y) / w : 0));
	// The tangent at each point: flat where the line turns or levels off, otherwise the weighted
	// mean of the two slopes, held to twice the shallower one so neither curve overshoots.
	const m = pts.map(() => 0);
	for (let i = 1; i < n - 1; i++) {
		if (s[i - 1] * s[i] <= 0) continue;
		const mean = (s[i - 1] * h[i] + s[i] * h[i - 1]) / (h[i - 1] + h[i]);
		m[i] = Math.sign(s[i]) * Math.min(2 * Math.abs(s[i - 1]), 2 * Math.abs(s[i]), Math.abs(mean));
	}
	// The ends take a one-sided tangent; two points make a straight line.
	m[0] = n === 2 ? s[0] : (3 * s[0] - m[1]) / 2;
	m[n - 1] = n === 2 ? s[0] : (3 * s[n - 2] - m[n - 2]) / 2;
	for (let i = 0; i < n - 1; i++) {
		const p1 = pts[i];
		const p2 = pts[i + 1];
		const dx = h[i] / 3;
		d += `C${r1(p1.x + dx)} ${r1(p1.y + m[i] * dx)},${r1(p2.x - dx)} ${r1(p2.y - m[i + 1] * dx)},${r1(p2.x)} ${r1(p2.y)}`;
	}
	return d;
}

/** Step-after: `M x0,y0 H x1 V y1 H x2 V y2 …`. */
export function stepPath(pts: Pt[]): string {
	if (!pts.length) return "";
	let d = `M${r1(pts[0].x)},${r1(pts[0].y)}`;
	for (let i = 1; i < pts.length; i++)
		d += ` H${r1(pts[i].x)} V${r1(pts[i].y)}`;
	return d;
}

/** "x,y x,y …" for polyline / polygon. */
export const pointsAttr = (pts: Pt[]): string =>
	pts.map((p) => `${r1(p.x)},${r1(p.y)}`).join(" ");

// ---------------------------------------------------------------- polar

/** A point at `deg` degrees clockwise from twelve o'clock. */
export function polar(cx: number, cy: number, r: number, deg: number): Pt {
	const a = ((deg - 90) * Math.PI) / 180;
	return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

/** Start and end angle (degrees, clockwise from twelve) of each slice. They sum to 360. */
export function sliceAngles(
	values: number[],
): { start: number; end: number }[] {
	const total = values.reduce((s, v) => s + Math.max(0, v), 0);
	let acc = 0;
	return values.map((v) => {
		const start = acc;
		acc += total > 0 ? (Math.max(0, v) / total) * 360 : 0;
		return { start, end: acc };
	});
}

/** A pie wedge. A full circle is drawn as two half arcs. */
export function piePath(
	cx: number,
	cy: number,
	r: number,
	start: number,
	end: number,
): string {
	if (end - start >= 359.999) {
		const a = polar(cx, cy, r, 0);
		const b = polar(cx, cy, r, 180);
		return `M${r2(a.x)} ${r2(a.y)}A${r2(r)} ${r2(r)} 0 1 1 ${r2(b.x)} ${r2(b.y)}A${r2(r)} ${r2(r)} 0 1 1 ${r2(a.x)} ${r2(a.y)}Z`;
	}
	const a = polar(cx, cy, r, start);
	const b = polar(cx, cy, r, end);
	const large = end - start > 180 ? 1 : 0;
	return `M${r2(cx)} ${r2(cy)}L${r2(a.x)} ${r2(a.y)}A${r2(r)} ${r2(r)} 0 ${large} 1 ${r2(b.x)} ${r2(b.y)}Z`;
}

/** A ring segment between radius `ri` and `ro`. */
export function donutPath(
	cx: number,
	cy: number,
	ro: number,
	ri: number,
	start: number,
	end: number,
): string {
	if (end - start >= 359.999) {
		// A single 100% slice: two whole circles in one path, with no radial edge for the slice's
		// stroke to draw a divider on. The outer runs clockwise and the inner counter-clockwise, so
		// the default nonzero fill leaves the hole empty.
		const ring = (r: number, sweep: 0 | 1) =>
			`M${r2(cx)} ${r2(cy - r)}A${r2(r)} ${r2(r)} 0 1 ${sweep} ${r2(cx)} ${r2(cy + r)}` +
			`A${r2(r)} ${r2(r)} 0 1 ${sweep} ${r2(cx)} ${r2(cy - r)}Z`;
		return ring(ro, 1) + ring(ri, 0);
	}
	const a = polar(cx, cy, ro, start);
	const b = polar(cx, cy, ro, end);
	const c = polar(cx, cy, ri, end);
	const d = polar(cx, cy, ri, start);
	const large = end - start > 180 ? 1 : 0;
	return (
		`M${r2(a.x)} ${r2(a.y)}A${r2(ro)} ${r2(ro)} 0 ${large} 1 ${r2(b.x)} ${r2(b.y)}` +
		`L${r2(c.x)} ${r2(c.y)}A${r2(ri)} ${r2(ri)} 0 ${large} 0 ${r2(d.x)} ${r2(d.y)}Z`
	);
}

// ---------------------------------------------------------------- tooltip placement

/**
 * ChartTooltip placement: 8px right of the mark, else 8px left; clamp to the frame;
 * centre vertically on the mark's data end, clamped. Returns px relative to `chart__fig`.
 */
export function placeTooltip(
	anchor: ChartAnchor,
	frame: { width: number; height: number },
	card: { width: number; height: number },
): { left: number; top: number } {
	const half = anchor.half ?? 0;
	let x = anchor.x + half + 8;
	if (x + card.width > frame.width) x = anchor.x - half - 8 - card.width;
	const clamp = (v: number, lo: number, hi: number) =>
		Math.max(lo, Math.min(v, Math.max(lo, hi)));
	return {
		left: Math.round(clamp(x, 0, frame.width - card.width)),
		top: Math.round(
			clamp(anchor.y - card.height / 2, 0, frame.height - card.height),
		),
	};
}

/** Approximate width of a label in px (for padding the y-axis to its longest tick). */
export const textWidth = (s: string, px = 7): number => s.length * px;

// ---------------------------------------------------------------- slices

export interface PreparedSlice {
	label: string;
	value: number;
	cls: string;
	pct: number;
	start: number;
	end: number;
}

/**
 * Pie and donut slices: largest first (unless `sort` is false), at most six — the tail is grouped
 * into "Other" — each in its slot, with its share and its angles clockwise from twelve o'clock.
 */
export function prepareSlices(
	data: { label: string; value: number; slot?: ChartSlot }[],
	sort = true,
	otherLabel = "Other",
): PreparedSlice[] {
	let list = data.filter((d) => d.value > 0).map((d) => ({ ...d }));
	if (sort) list.sort((a, b) => b.value - a.value);
	if (list.length > 6) {
		const head = list.slice(0, 5);
		const rest = list.slice(5).reduce((t, d) => t + d.value, 0);
		list = [...head, { label: otherLabel, value: rest, slot: 6 }];
	}
	const total = list.reduce((t, d) => t + d.value, 0);
	const angles = sliceAngles(list.map((d) => d.value));
	return list.map((d, i) => ({
		label: d.label,
		value: d.value,
		cls: slotClass(d.slot, i),
		pct: total > 0 ? (d.value / total) * 100 : 0,
		start: angles[i].start,
		end: angles[i].end,
	}));
}

// ---------------------------------------------------------------- heatmap

/**
 * Quartile cut points of the distinct values above zero, interpolated as d3.quantile does (R-7):
 * heatCuts([0, 1, 10, 100]) → [5.5, 10, 55]. Empty when no value is above zero. Each value counts
 * once, however many cells hold it, so a run of equal low counts cannot pull every cut down onto
 * the smallest value: thirty 1s, five 2s and one 50 give [1.5, 2, 26], not [1, 1, 1].
 */
export function heatCuts(values: number[]): number[] {
	const xs = [...new Set(values.filter((v) => Number.isFinite(v) && v > 0))].sort((a, b) => a - b);
	if (!xs.length) return [];
	return [0.25, 0.5, 0.75].map((p) => {
		const i = (xs.length - 1) * p;
		const lo = Math.floor(i);
		const hi = Math.min(lo + 1, xs.length - 1);
		return xs[lo] + (xs[hi] - xs[lo]) * (i - lo);
	});
}

/**
 * The step a heatmap cell is shaded in: 0 (the empty step) for zero and below, otherwise 1 plus
 * the number of `heatCuts` at or under the value, so 1–4 by quartile of the distinct values above
 * zero. The largest value is always step 4; the smallest is step 1 unless it is the only one.
 */
export function heatStep(value: number, cuts: number[]): number {
	if (!(value > 0) || !cuts.length) return 0;
	return 1 + cuts.filter((c) => value >= c).length;
}

/**
 * What is wrong with the shape of a heatmap's values, as a console warning, or null when there is
 * one row of values per row label and one value per column.
 */
export function heatmapProblem(
	rows: string[],
	columns: number,
	values: readonly (readonly unknown[] | null | undefined)[] | null | undefined,
): string | null {
	const list = values ?? [];
	const found: string[] = [];
	if (list.length !== rows.length)
		found.push(`${list.length} rows of values for ${rows.length} row labels`);
	rows.forEach((name, r) => {
		const n = list[r]?.length ?? 0;
		if (r < list.length && n !== columns)
			found.push(`row ${r} ("${name}") has ${n} values for ${columns} columns`);
	});
	if (!found.length) return null;
	return `EcoHeatmap: values should be ${rows.length} rows × ${columns} columns, but ${found.join("; ")}. Missing cells are blank and extra values are ignored.`;
}
