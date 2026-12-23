<script setup lang="ts">
/**
 * LineChart — change over time: a 2px line per series in its slot, a dot on the last point and
 * the value beside it. Two to four series; one y-axis only. Label the line ends rather than every
 * point. `emphasis` keeps one series in its slot colour and greys the rest (`--text-disabled`),
 * which is almost always clearer than several colours competing. Hover or focus a period for a
 * ChartTooltip listing every series.
 */
import { computed, ref } from "vue";
import { useFirstShow } from "../../composables/useFirstShow";
import ChartFrame from "./ChartFrame.vue";
import EcoChartTooltip from "./EcoChartTooltip.vue";
import type { ChartFormat, ChartLegendItem, ChartSeries, ChartSlot, ChartTooltipData } from "./types";
import { useChartHover, useChartWidth, useTextMeasure } from "./useChart";
import {
	defaultFormat,
	endRoom,
	fitText,
	labelledIndices,
	niceTicks,
	pointsAttr,
	r1,
	slotClass,
	spaceLabels,
	spreadLabels,
	thinEvery,
	type Pt,
} from "./utils";

defineOptions({ name: "EcoLineChart" });

const props = withDefaults(
	defineProps<{
		labels: string[];
		/** Two to four series, in slot order. */
		series: ChartSeries[];
		/** The one series the story is about (index or name); the others turn grey and lose their labels. */
		emphasis?: number | string;
		/** Value beside each line's last point. Default: on for four series or fewer. */
		endLabels?: boolean;
		valueFormat?: ChartFormat;
		tickFormat?: ChartFormat;
		/** Long period names for the tooltip ("October 2026"). */
		titles?: string[];
		height?: number;
		width?: number;
		title?: string;
		subtitle?: string;
		caption?: string;
		ariaLabel?: string;
		legend?: boolean;
		emptyTitle?: string;
		emptyText?: string;
		/** Draw in once, when the chart first appears with data. Read at mount; never under reduced motion. */
		drawIn?: boolean;
		tooltip?: (index: number) => ChartTooltipData;
	}>(),
	{ endLabels: undefined, legend: true, emptyTitle: "No data yet", emptyText: "Lines appear after the first period closes." },
);

const emit = defineEmits<{ "active-change": [index: number | null] }>();

const fig = ref<HTMLElement | null>(null);
const svg = ref<SVGSVGElement | null>(null);
const measureName = useTextMeasure(svg, "ax__t ax__t--x");
const measureValue = useTextMeasure(svg, "mk-val mk-val--end");
const W = useChartWidth(fig, () => 640, () => props.width);
const { active, open, close, focus, tabindexOf, onKeydown } = useChartHover((i) => emit("active-change", i));

const fmt = computed(() => props.valueFormat ?? defaultFormat);
const tickFmt = computed(() => props.tickFormat ?? fmt.value);
const n = computed(() => props.labels.length);
const H = computed(() => props.height ?? 240);
const isEmpty = computed(
	() => n.value === 0 || !props.series.some((s) => s.values.some((v) => v !== null && v !== undefined)),
);
const drawing = useFirstShow(() => props.drawIn, () => !isEmpty.value);

const emphIdx = computed(() => {
	if (typeof props.emphasis === "number") return props.emphasis;
	if (typeof props.emphasis === "string") return props.series.findIndex((s) => s.name === props.emphasis);
	return -1;
});
const showEnds = computed(() => props.endLabels ?? props.series.length <= 4);

const layout = computed(() => {
	const all = props.series.flatMap((s) => s.values.filter((v): v is number => v !== null && v !== undefined));
	const ticks = niceTicks(Math.max(0, ...all));
	const texts = ticks.ticks.map((t) => (t === 0 ? "0" : tickFmt.value(t)));
	const padL = Math.max(44, 16 + Math.max(...texts.map((t) => t.length)) * 7);
	const top = 14;
	const base = H.value - 28;
	const y = (v: number) => base - (v / ticks.max) * (base - top);
	/* End figures: those at the last period share a column, so they are kept a line of text apart;
	   a series that ends earlier keeps its figure beside its own last point. When the plot cannot
	   hold them apart, or a figure would take too much of its width, none is shown. */
	const ends = (showEnds.value ? props.series : []).flatMap((s, j) => {
		if (emphIdx.value >= 0 && emphIdx.value !== j) return [];
		let i = Math.min(s.values.length, n.value) - 1;
		while (i >= 0 && (s.values[i] === null || s.values[i] === undefined)) i--;
		return i < 0 ? [] : [{ j, i, v: s.values[i] as number }];
	});
	const column = ends.filter((e) => e.i === n.value - 1);
	const at = column.map((e) => y(e.v));
	const placed = spreadLabels(at, 14, Math.min(top, ...at), Math.max(base, ...at));
	const room = placed
		? endRoom(W.value - padL, ends.map((e) => ({ at: n.value > 1 ? e.i / (n.value - 1) : 0.5, width: measureValue(fmt.value(e.v)) })))
		: null;
	/** The height of each line's end figure, by series; none where no figure is shown. */
	const endY: (number | undefined)[] = [];
	if (placed && room !== null) {
		for (const e of ends) endY[e.j] = y(e.v);
		column.forEach((e, k) => (endY[e.j] = placed[k]));
	}
	const padR = showEnds.value ? (room ?? 54) : 16;
	const x1 = W.value - padR;
	const step = n.value > 1 ? (x1 - padL) / (n.value - 1) : 0;
	return {
		padL,
		x1,
		top,
		base,
		step: step || x1 - padL,
		ticks: ticks.ticks.map((t, j) => ({ v: t, text: texts[j] })),
		x: (i: number) => (n.value > 1 ? padL + i * step : (padL + x1) / 2),
		y,
		endY,
	};
});

interface Line {
	cls: string;
	style?: string;
	name: string;
	segments: Pt[][];
	/** Values between two gaps, which no line reaches (the last point has its own dot). */
	lone: Pt[];
	/** The series' own last point with a value, and its index. */
	last?: Pt & { v: number; i: number };
	pts: (Pt | null)[];
	emphasised: boolean;
	slot: ChartSlot;
}

const lines = computed<Line[]>(() =>
	props.series.map((s, j) => {
		const L = layout.value;
		const pts = s.values.slice(0, n.value).map((v, i) => (v === null || v === undefined ? null : { x: L.x(i), y: L.y(v) }));
		const segments: Pt[][] = [];
		let cur: Pt[] = [];
		for (const p of pts) {
			if (p) cur.push(p);
			else if (cur.length) {
				segments.push(cur);
				cur = [];
			}
		}
		if (cur.length) segments.push(cur);
		let li = -1;
		for (let i = pts.length - 1; i >= 0; i--) if (pts[i]) { li = i; break; }
		const grey = emphIdx.value >= 0 && emphIdx.value !== j;
		return {
			cls: grey ? "" : slotClass(s.slot, j),
			style: grey ? "color:var(--text-disabled)" : undefined,
			name: s.name,
			segments,
			lone: segments.filter((seg) => seg.length === 1 && seg[0] !== pts[li]).map((seg) => seg[0]),
			last: li >= 0 ? { ...(pts[li] as Pt), v: s.values[li] as number, i: li } : undefined,
			pts,
			emphasised: !grey,
			slot: s.slot ?? (Math.min(j + 1, 6) as ChartSlot),
		};
	}),
);

/** Axis names: thinned when they would touch, and cut first when thinning whole names is not enough. */
const xls = computed(() => {
	const L = layout.value;
	const xs = props.labels.map((_, i) => L.x(i));
	const every = thinEvery(L.step, 44);
	let names = props.labels;
	let spaced = spaceLabels(xs, names.map(measureName), W.value, every);
	if (!spaced.fits) {
		// A third of the plot leaves room for more than the last name.
		names = names.map((t) => fitText(t, (L.x1 - L.padL) / 3, measureName));
		spaced = spaceLabels(xs, names.map(measureName), W.value, every);
	}
	const keep = labelledIndices(n.value, spaced.every);
	return names.map((t, i) => ({ t, x: spaced.xs[i], show: keep.has(i) }));
});

const titleOf = (i: number) => props.titles?.[i] ?? props.labels[i] ?? "";
const valueText = (v: number | null | undefined) => (v === null || v === undefined ? "no data" : fmt.value(v));

function tipFor(i: number): ChartTooltipData {
	if (props.tooltip) return props.tooltip(i);
	return {
		title: titleOf(i),
		rows: props.series.map((s, j) => ({
			label: s.name,
			value: s.values[i] === null || s.values[i] === undefined ? "—" : fmt.value(s.values[i] as number),
			slot: s.slot ?? (Math.min(j + 1, 6) as ChartSlot),
			key: "key" as const,
		})),
	};
}
const hitLabel = (i: number) =>
	`${titleOf(i)}: ${props.series.map((s) => `${s.name} ${valueText(s.values[i])}`).join(", ")}.`;

const tip = computed(() => (active.value === null ? null : tipFor(active.value)));
const anchor = computed(() => {
	const i = active.value;
	if (i === null) return null;
	const ys = lines.value.map((l) => l.pts[i]?.y).filter((y): y is number => y !== undefined);
	const k = fig.value && fig.value.clientWidth > 0 ? fig.value.clientWidth / W.value : 1;
	return { x: layout.value.x(i) * k, y: (ys.length ? Math.min(...ys) : layout.value.base) * k, half: 4 };
});

const legendItems = computed<ChartLegendItem[]>(() =>
	props.legend && props.series.length >= 2
		? lines.value.map((l) => ({
				label: l.name,
				cls: l.cls || undefined,
				style: l.style,
				key: "key" as const,
				n: l.last ? fmt.value(l.last.v) : undefined,
			}))
		: [],
);

const svgLabel = computed(() => props.ariaLabel ?? props.title ?? "Line chart");
</script>

<template>
	<ChartFrame
		:class="{ 'is-drawing': drawing }"
		:title="title"
		:subtitle="subtitle"
		:caption="caption"
		:empty="isEmpty"
		empty-icon="ri-line-chart-line"
		:empty-title="emptyTitle"
		:empty-text="emptyText"
		:empty-height="H"
		:legend="legendItems"
	>
		<template v-if="$slots.head" #head><slot name="head" /></template>
		<template v-if="$slots.actions" #actions><slot name="actions" /></template>
		<template v-if="$slots.footer" #footer><slot name="footer" /></template>
		<div ref="fig" class="chart__fig" @keydown="onKeydown">
			<svg ref="svg" :viewBox="`0 0 ${W} ${H}`" role="group" :aria-label="svgLabel">
				<g aria-hidden="true">
					<template v-for="t in layout.ticks" :key="t.v">
						<line class="ax" :x1="r1(layout.padL)" :y1="r1(layout.y(t.v))" :x2="r1(layout.x1)" :y2="r1(layout.y(t.v))" />
						<text class="ax__t ax__t--y" :x="r1(layout.padL - 8)" :y="r1(layout.y(t.v) + 4)">{{ t.text }}</text>
					</template>
					<template v-for="(l, i) in xls" :key="i">
						<text v-if="l.show" class="ax__t ax__t--x" :x="r1(l.x)" :y="r1(layout.base + 20)">{{ l.t }}</text>
					</template>
					<line class="ax ax--strong" :x1="r1(layout.padL)" :y1="r1(layout.base)" :x2="r1(layout.x1)" :y2="r1(layout.base)" />
				</g>
				<g v-for="(l, j) in lines" :key="j" :class="l.cls" :style="l.style" aria-hidden="true">
					<title>{{ l.name }}{{ l.last ? ` — ${labels[l.last.i]} ${fmt(l.last.v)}` : "" }}</title>
					<polyline v-for="(seg, k) in l.segments" :key="k" class="mk-line" :points="pointsAttr(seg)" :pathLength="drawing ? 1 : undefined" />
					<circle v-for="(p, k) in l.lone" :key="`lone${k}`" class="mk-dot" :cx="r1(p.x)" :cy="r1(p.y)" r="4" />
					<circle v-if="l.last" class="mk-dot" :cx="r1(l.last.x)" :cy="r1(l.last.y)" r="4" />
					<circle
						v-if="active !== null && l.pts[active] && active !== l.last?.i && !l.lone.includes(l.pts[active]!)"
						class="mk-dot"
						:class="{ 'mk-dot--at': drawing }"
						:cx="r1(l.pts[active]!.x)"
						:cy="r1(l.pts[active]!.y)"
						r="4"
					/>
					<text
						v-if="layout.endY[j] !== undefined && l.last"
						class="mk-val mk-val--end"
						:x="r1(l.last.x + 10)"
						:y="r1(layout.endY[j]! + 4)"
					>{{ fmt(l.last.v) }}</text>
				</g>
				<g v-for="(_, i) in labels" :key="`h${i}`" :class="['pt', active === i ? 'on' : null]">
					<rect
						class="mk-hit"
						:x="r1(Math.max(0, layout.x(i) - layout.step / 2))"
						:y="r1(layout.top)"
						:width="r1(layout.step)"
						:height="r1(layout.base - layout.top)"
						rx="6"
						:tabindex="tabindexOf(i, labels.length)"
						role="img"
						:aria-label="hitLabel(i)"
						@pointerenter="open(i)"
						@pointerleave="close"
						@focus="focus(i)"
						@blur="close"
					/>
				</g>
			</svg>
			<EcoChartTooltip v-bind="tip ?? {}" :open="tip !== null" :anchor="anchor" @close="close" />
		</div>
	</ChartFrame>
</template>
