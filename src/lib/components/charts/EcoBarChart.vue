<script setup lang="ts">
/**
 * BarChart — magnitude compared across periods or categories: flat columns or bars from zero,
 * 60% of the band (at most 64 units), a 3px radius on the data end only, a strong baseline.
 * Forms: `columns` (values on the caps, no axis), `ghost` (against last period, with a scale),
 * `stacked` (parts of a whole; with a y-axis past eight periods), `horizontal` (long names) and
 * `emphasis` (one bar in accent, the rest `s-rest`, optionally against a `target`).
 * Label the caps or keep the axis, never both. Hover or focus a band for its ChartTooltip.
 */
import { computed, ref } from "vue";
import { useFirstShow } from "../../composables/useFirstShow";
import ChartFrame from "./ChartFrame.vue";
import EcoChartTooltip from "./EcoChartTooltip.vue";
import type { BarChartForm, ChartAnchor, ChartSlot, ChartFormat, ChartLegendItem, ChartSeries, ChartTooltipData } from "./types";
import { useChartHover, useChartWidth, useTextMeasure } from "./useChart";
import {
	bands,
	barsEnd,
	barWidth,
	changeText,
	columnPath,
	defaultFormat,
	fitText,
	hbarPath,
	labelledIndices,
	niceTicks,
	r1,
	segmentPath,
	signed,
	slotClass,
	thinEvery,
} from "./utils";

defineOptions({ name: "EcoBarChart" });

const props = withDefaults(
	defineProps<{
		/** Period or category labels on the axis ("Mar", "Site reliability"). */
		labels: string[];
		/** One series: a value per label. */
		data?: (number | null)[];
		/** Stacked series, bottom segment first (largest at the bottom). */
		series?: ChartSeries[];
		/** Defaults to `stacked` when `series` is given, else `columns`. */
		form?: BarChartForm;
		/** Last period's values for the `ghost` form. */
		ghost?: (number | null)[];
		/** Legend name of this period (`ghost` form). */
		name?: string;
		/** Legend name of the ghost line. */
		ghostName?: string;
		/** Highlighted label (index or label text): `xl on`, and the emphasised bar. Defaults to the latest. */
		current?: number | string;
		/** A target hairline with its label. */
		target?: number;
		targetLabel?: string;
		/** Long period names for the tooltip and the hit labels ("October 2026"). Default: `labels`. */
		titles?: string[];
		/** Unit after the figure: "requests closed", "open". */
		unit?: string;
		/** Formats every figure in the tooltip and the hit labels. */
		valueFormat?: ChartFormat;
		/** Formats cap labels and legend values (e.g. "$74.9k"). Default: `valueFormat`. */
		capFormat?: ChartFormat;
		/** Formats y ticks. Default: `capFormat`. */
		tickFormat?: ChartFormat;
		/** Show a y-axis with dashed gridlines. Default: on for `ghost`, and for `stacked` past 8 periods. */
		axis?: boolean;
		/** viewBox height (px at the measured width). Default 234; horizontal grows with the rows. */
		height?: number;
		/** Fix the viewBox width instead of measuring the frame. */
		width?: number;
		/** Space for the names in the horizontal form. A longer name ends in "…". */
		nameWidth?: number;
		/** Denominator for the share in the horizontal form. Default: the sum of `data`. */
		total?: number;
		title?: string;
		subtitle?: string;
		caption?: string;
		ariaLabel?: string;
		legend?: boolean;
		emptyTitle?: string;
		emptyText?: string;
		/** Draw in once, when the chart first appears with data. Read at mount; never under reduced motion. */
		drawIn?: boolean;
		/** Override the tooltip card for a band. */
		tooltip?: (index: number) => ChartTooltipData;
		/** Override the hit area's label for a band. */
		pointLabel?: (index: number) => string;
	}>(),
	{
		data: () => [],
		axis: undefined,
		ghostName: "Last year",
		name: "This year",
		nameWidth: 132,
		legend: true,
		emptyTitle: "No data yet",
		emptyText: "Bars appear once the first period has a value.",
	},
);

const emit = defineEmits<{
	/** The band under the pointer or focus, or `null` when none. */
	"active-change": [index: number | null];
}>();

const fig = ref<HTMLElement | null>(null);
const svg = ref<SVGSVGElement | null>(null);
const measureName = useTextMeasure(svg, "barname");
const measureValue = useTextMeasure(svg, "barval");
const effForm = computed<BarChartForm>(() => props.form ?? (props.series?.length ? "stacked" : "columns"));
const horizontal = computed(() => effForm.value === "horizontal");
const W = useChartWidth(fig, () => (horizontal.value ? 554 : 900), () => props.width);
const { active, open, close, focus, tabindexOf, onKeydown } = useChartHover((i) => emit("active-change", i));

const fmt = computed(() => props.valueFormat ?? defaultFormat);
const capFmt = computed(() => props.capFormat ?? fmt.value);
const tickFmt = computed(() => props.tickFormat ?? capFmt.value);
const n = computed(() => props.labels.length);
const titleOf = (i: number) => props.titles?.[i] ?? props.labels[i] ?? "";
const u = (s?: string) => (s ? ` ${s}` : "");

const stacked = computed(() => effForm.value === "stacked" && !!props.series?.length);
const seriesList = computed(() => props.series ?? []);
const valueAt = (s: ChartSeries, i: number) => Math.max(0, s.values[i] ?? 0);
const totals = computed(() =>
	Array.from({ length: n.value }, (_, i) =>
		stacked.value ? seriesList.value.reduce((t, s) => t + valueAt(s, i), 0) : (props.data[i] ?? null),
	),
);
const isEmpty = computed(
	() => n.value === 0 || !totals.value.some((v) => v !== null && Number.isFinite(v) && v !== 0),
);
const drawing = useFirstShow(() => props.drawIn, () => !isEmpty.value);

const currentIdx = computed(() => {
	if (typeof props.current === "number") return props.current;
	if (typeof props.current === "string") return props.labels.indexOf(props.current);
	return horizontal.value ? -1 : n.value - 1;
});

const axisOn = computed(
	() => !horizontal.value && (props.axis ?? (effForm.value === "ghost" || (stacked.value && n.value > 8))),
);
/** Which caps carry their value. */
const caps = computed<"all" | "current" | "none">(() => {
	if (effForm.value === "emphasis") return "current";
	if (effForm.value === "ghost") return "none";
	if (stacked.value) return axisOn.value ? "current" : "all";
	return axisOn.value ? "none" : "all";
});

const H = computed(() => (horizontal.value ? 8 + n.value * 34 : (props.height ?? 234)));

const maxVal = computed(() => {
	const vals = totals.value.filter((v): v is number => v !== null);
	if (effForm.value === "ghost") for (const g of props.ghost ?? []) if (g !== null && g !== undefined) vals.push(g);
	if (props.target !== undefined) vals.push(props.target);
	return Math.max(0, ...vals);
});

/** Vertical layout. */
const layout = computed(() => {
	const w = W.value;
	const narrow = w < 480;
	const ticks = axisOn.value ? niceTicks(maxVal.value) : null;
	const tickTexts = ticks ? ticks.ticks.map((t) => (t === 0 ? "0" : tickFmt.value(t))) : [];
	const longest = Math.max(0, ...tickTexts.map((t) => t.length));
	const padL = ticks ? Math.max(40, 12 + longest * 8 - (narrow ? 4 : 0)) : 8;
	const padR = narrow && ticks ? 4 : 8;
	const top = axisOn.value ? (caps.value === "none" ? 14 : 18) : 26;
	const base = H.value - 32;
	const yMax = ticks ? ticks.max : maxVal.value || 1;
	const k = (base - top) / yMax;
	const { band, starts } = bands(n.value, padL, w - padR);
	return { w, padL, padR, top, base, k, band, starts, ticks, tickTexts, y: (v: number) => base - v * k };
});

interface Bar {
	d: string;
	cls?: string;
}
interface Pt {
	cls: (string | null)[];
	bars: Bar[];
	ghost?: string;
	val?: { x: number; y: number; text: string; end?: boolean };
	name?: { x: number; y: number; text: string };
	hit: { x: number; y: number; w: number; h: number };
	anchor: ChartAnchor;
	label: string;
}

const pts = computed<Pt[]>(() => {
	if (isEmpty.value) return [];
	return horizontal.value ? horizontalPts() : verticalPts();
});

function verticalPts(): Pt[] {
	const L = layout.value;
	const bw = barWidth(L.band);
	return props.labels.map((_, i) => {
		const start = L.starts[i];
		const bx = start + (L.band - bw) / 2;
		const cx = start + L.band / 2;
		const bars: Bar[] = [];
		const total = totals.value[i] ?? 0;
		let barTop = L.base;
		if (stacked.value) {
			const segs = seriesList.value.map((s, j) => ({ v: valueAt(s, i), cls: slotClass(s.slot, j) }));
			const positive = segs.map((s, j) => (s.v > 0 ? j : -1)).filter((j) => j >= 0);
			const first = positive[0];
			const last = positive[positive.length - 1];
			let cum = 0;
			segs.forEach((s, j) => {
				if (s.v <= 0) return;
				const yTop = L.y(cum + s.v);
				const bottom = j === first ? L.base : L.y(cum) - 2;
				const d = j === last ? columnPath(bx, bw, bottom, yTop) : segmentPath(bx, bw, yTop, bottom - yTop);
				bars.push({ d, cls: s.cls });
				cum += s.v;
			});
			barTop = L.y(cum);
		} else if (total > 0) {
			barTop = L.y(total);
			bars.push({ d: columnPath(bx, bw, L.base, barTop) });
		}
		let ghost: string | undefined;
		const g = props.ghost?.[i];
		if (effForm.value === "ghost" && g !== null && g !== undefined) {
			ghost = `M${r1(bx - 6)} ${r1(L.y(g))}H${r1(bx + bw + 6)}`;
		}
		const showCap = caps.value === "all" || (caps.value === "current" && i === currentIdx.value);
		const capText = capFmt.value(total);
		// Keep a centred cap inside the plot: at narrow widths the last column's label otherwise spills past the right edge.
		const capX = Math.max(capText.length * 3.6 + 1, Math.min(cx, L.w - capText.length * 3.6 - 1));
		const val = showCap && totals.value[i] !== null ? { x: capX, y: barTop - 8, text: capText } : undefined;
		return {
			cls: ["pt", effForm.value === "emphasis" && i !== currentIdx.value ? "s-rest" : null, active.value === i ? "on" : null],
			bars,
			ghost,
			val,
			hit: { x: start, y: L.top, w: L.band, h: L.base - L.top },
			anchor: { x: cx, y: barTop, half: bw / 2 },
			label: props.pointLabel ? props.pointLabel(i) : ariaFor(i),
		};
	});
}

/** Horizontal layout: the scale stops early enough for the figure after every bar to fit. */
const hLayout = computed(() => {
	const x0 = props.nameWidth;
	const max = maxVal.value || 1;
	const values = props.labels.map((_, i) => Math.max(0, props.data[i] ?? 0));
	const texts = values.map((v) => capFmt.value(v));
	const xEnd = barsEnd(W.value, x0, values, texts.map(measureValue), max);
	return { x0, xEnd, k: (xEnd - x0) / max };
});

function horizontalPts(): Pt[] {
	const { x0, k } = hLayout.value;
	const rowH = 34;
	const th = Math.round(barWidth(rowH));
	return props.labels.map((label, i) => {
		const y0 = 4 + i * rowH;
		const v = Math.max(0, props.data[i] ?? 0);
		const end = x0 + v * k;
		const text = capFmt.value(v);
		return {
			cls: ["pt", active.value === i ? "on" : null],
			bars: v > 0 ? [{ d: hbarPath(x0, end, y0 + (rowH - th) / 2, th) }] : [],
			name: { x: x0 - 12, y: y0 + 21, text: fitText(label, x0 - 12, measureName) },
			val: { x: end + 8, y: y0 + 21, text, end: true },
			hit: { x: 0, y: y0, w: W.value, h: rowH },
			anchor: { x: end + 8 + text.length * 7, y: y0 + rowH / 2 },
			label: props.pointLabel ? props.pointLabel(i) : ariaFor(i),
		};
	});
}

const shareTotal = computed(() => props.total ?? props.data.reduce<number>((t, v) => t + Math.max(0, v ?? 0), 0));
const share = (v: number) => (shareTotal.value > 0 ? `${Math.round((v / shareTotal.value) * 100)}%` : "—");

function ariaFor(i: number): string {
	const t = titleOf(i);
	const f = fmt.value;
	if (stacked.value) {
		const parts = seriesList.value.map((s) => `${s.name} ${f(valueAt(s, i))}`).join(", ");
		return `${t}: ${f(totals.value[i] ?? 0)}${u(props.unit ?? "total")}. ${parts}.`;
	}
	const v = props.data[i];
	if (v === null || v === undefined) return `${t}: no data.`;
	if (horizontal.value) return `${t}: ${f(v)}${u(props.unit)}, ${share(v)} of the total.`;
	if (effForm.value === "ghost") {
		const g = props.ghost?.[i];
		if (g === null || g === undefined) return `${t}: ${f(v)}${u(props.unit)} ${props.name.toLowerCase()}.`;
		const d = v - g;
		const dir = d > 0 ? `, up ${f(d)}` : d < 0 ? `, down ${f(-d)}` : ", the same";
		return `${t}: ${f(v)}${u(props.unit)} ${props.name.toLowerCase()} against ${f(g)} ${props.ghostName.toLowerCase()}${dir}.`;
	}
	if (props.target !== undefined) {
		const d = v - props.target;
		const rel = d === 0 ? "on" : `${f(Math.abs(d))} ${d > 0 ? "over" : "under"}`;
		return `${t}: ${f(v)}${u(props.unit)}, ${rel} the target of ${f(props.target)}.`;
	}
	const prev = i > 0 ? props.data[i - 1] : null;
	if (prev === null || prev === undefined) return `${t}: ${f(v)}${u(props.unit)}.`;
	const d = v - prev;
	const dir = d > 0 ? `up ${f(d)}` : d < 0 ? `down ${f(-d)}` : "level";
	return `${t}: ${f(v)}${u(props.unit)}, ${dir} on ${titleOf(i - 1)}.`;
}

function tipFor(i: number): ChartTooltipData {
	if (props.tooltip) return props.tooltip(i);
	const f = fmt.value;
	const title = titleOf(i);
	if (stacked.value) {
		return {
			title,
			total: f(totals.value[i] ?? 0),
			unit: props.unit ?? "total",
			rows: seriesList.value
				.map((s, j) => ({ label: s.name, value: f(valueAt(s, i)), slot: s.slot ?? (Math.min(j + 1, 6) as ChartSlot), key: "sw" as const }))
				.reverse(),
		};
	}
	const v = props.data[i];
	if (v === null || v === undefined) return { title, total: "—", note: "No data for this period." };
	if (horizontal.value) {
		return { title, total: f(v), unit: props.unit, rows: [{ label: "Share of total", value: share(v) }] };
	}
	if (effForm.value === "ghost") {
		const g = props.ghost?.[i];
		const rows = g === null || g === undefined ? [] : [
			{ label: props.ghostName, value: f(g) },
			{ label: "Change", value: changeText(v, g, f) },
		];
		return { title, total: f(v), unit: props.name.toLowerCase(), rows };
	}
	if (props.target !== undefined) {
		return { title, total: f(v), unit: props.unit, rows: [{ label: `Against target of ${f(props.target)}`, value: signed(v - props.target, f) }] };
	}
	const prev = i > 0 ? props.data[i - 1] : null;
	const rows = prev === null || prev === undefined ? [] : [{ label: `Change on ${titleOf(i - 1)}`, value: changeText(v, prev, f) }];
	return { title, total: f(v), unit: props.unit, rows };
}

const tip = computed(() => (active.value === null ? null : tipFor(active.value)));
const anchor = computed(() => {
	if (active.value === null) return null;
	const a = pts.value[active.value]?.anchor;
	const k = fig.value && fig.value.clientWidth > 0 ? fig.value.clientWidth / W.value : 1;
	return a ? { x: a.x * k, y: a.y * k, half: (a.half ?? 0) * k } : null;
});

const xls = computed(() => {
	if (horizontal.value || isEmpty.value) return [];
	const L = layout.value;
	const keep = labelledIndices(n.value, thinEvery(L.band));
	return props.labels.map((text, i) => ({ text, x: L.starts[i] + L.band / 2, show: keep.has(i), on: i === currentIdx.value }));
});

const grid = computed(() => {
	const L = layout.value;
	if (!L.ticks) return [];
	return L.ticks.ticks.map((t, j) => ({ v: t, y: L.y(t), text: L.tickTexts[j] }));
});

const legendItems = computed<ChartLegendItem[]>(() => {
	if (!props.legend) return [];
	if (effForm.value === "ghost") {
		return [
			{ label: props.name, cls: "s1" },
			{ label: props.ghostName, key: "key", style: "color:var(--text-primary)" },
		];
	}
	if (stacked.value && seriesList.value.length >= 2) {
		const last = n.value - 1;
		return seriesList.value.map((s, j) => ({ label: s.name, cls: slotClass(s.slot, j), n: capFmt.value(valueAt(s, last)) }));
	}
	return [];
});

const svgLabel = computed(() => props.ariaLabel ?? props.title ?? "Bar chart");

/** While drawing in: the zero line every bar grows from, in view box units. */
const drawFrom = computed(() => {
	if (!drawing.value) return undefined;
	const [x, y] = horizontal.value ? [hLayout.value.x0, 0] : [0, layout.value.base];
	return { "--draw-x": `${x}px`, "--draw-y": `${y}px` };
});
</script>

<template>
	<ChartFrame
		:class="{ 'is-drawing': drawing }"
		:title="title"
		:subtitle="subtitle"
		:caption="caption"
		:empty="isEmpty"
		:empty-title="emptyTitle"
		:empty-text="emptyText"
		:empty-height="H + 2"
		:legend="legendItems"
	>
		<template v-if="$slots.head" #head><slot name="head" /></template>
		<template v-if="$slots.actions" #actions><slot name="actions" /></template>
		<template v-if="$slots.footer" #footer><slot name="footer" /></template>
		<div ref="fig" class="chart__fig" @keydown="onKeydown">
			<svg
				ref="svg"
				:class="['plot', stacked ? null : 's1', drawing && horizontal ? 'plot--h' : null]"
				:style="drawFrom"
				:viewBox="`0 0 ${W} ${H}`"
				role="group"
				:aria-label="svgLabel"
			>
				<g v-if="grid.length" aria-hidden="true">
					<template v-for="g in grid" :key="g.v">
						<line v-if="g.v !== 0" class="grid" :x1="r1(layout.padL)" :y1="r1(g.y)" :x2="r1(W - layout.padR)" :y2="r1(g.y)" />
						<text class="ytick" :x="r1(layout.padL - 8)" :y="r1(g.y + 4)">{{ g.text }}</text>
					</template>
				</g>
				<template v-for="(p, i) in pts" :key="i">
					<g :class="p.cls">
						<template v-for="(b, j) in p.bars" :key="j">
							<g v-if="b.cls" :class="b.cls"><path class="bar" :d="b.d" /></g>
							<path v-else class="bar" :d="b.d" />
						</template>
						<path v-if="p.ghost" class="ghost" :d="p.ghost" />
						<text v-if="p.name" class="barname" :x="r1(p.name.x)" :y="r1(p.name.y)" aria-hidden="true">{{ p.name.text }}</text>
						<text
							v-if="p.val"
							:class="['barval', p.val.end ? 'barval--end' : null]"
							:x="r1(p.val.x)"
							:y="r1(p.val.y)"
							aria-hidden="true"
						>{{ p.val.text }}</text>
						<rect
							class="hit"
							:x="r1(p.hit.x)"
							:y="r1(p.hit.y)"
							:width="r1(p.hit.w)"
							:height="r1(p.hit.h)"
							rx="6"
							:tabindex="tabindexOf(i, pts.length)"
							role="img"
							:aria-label="p.label"
							@pointerenter="open(i)"
							@pointerleave="close"
							@focus="focus(i)"
							@blur="close"
						/>
					</g>
					<text
						v-if="xls[i]?.show"
						:class="['xl', xls[i].on ? 'on' : null]"
						:x="r1(xls[i].x)"
						:y="r1(layout.base + 22)"
						aria-hidden="true"
					>{{ xls[i].text }}</text>
				</template>
				<template v-if="target !== undefined && !horizontal">
					<line class="target" :x1="r1(layout.padL)" :y1="r1(layout.y(target))" :x2="r1(W - layout.padR)" :y2="r1(layout.y(target))" aria-hidden="true" />
					<text class="targetl" :x="r1(layout.padL)" :y="r1(layout.y(target) - 7)" aria-hidden="true">{{ targetLabel ?? `Target ${fmt(target)}` }}</text>
				</template>
				<line
					v-if="horizontal"
					class="ax ax--strong"
					:x1="hLayout.x0"
					y1="4"
					:x2="hLayout.x0"
					:y2="H - 4"
					aria-hidden="true"
				/>
				<line
					v-else
					class="ax ax--strong"
					:x1="r1(layout.padL)"
					:y1="r1(layout.base)"
					:x2="r1(W - layout.padR)"
					:y2="r1(layout.base)"
					aria-hidden="true"
				/>
			</svg>
			<EcoChartTooltip v-bind="tip ?? {}" :open="tip !== null" :anchor="anchor" @close="close" />
		</div>
	</ChartFrame>
</template>
