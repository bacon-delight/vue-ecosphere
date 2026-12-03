<script setup lang="ts">
/**
 * DivergingBarChart — two opposed amounts per period, growing up and down from one strong zero
 * line: over above it in `s1`, under below it in `s6`. One shared "nice" scale, signed ticks,
 * bars 60% of the band (at most 26 units) that stop 1px short of zero, a 3px stub for a tiny
 * amount, and a two-line month / year axis thinned from the latest. Never red and green: the sides
 * are named in words in the legend, the ticks, the tooltip and every hit label.
 */
import { computed, ref } from "vue";
import ChartFrame from "./ChartFrame.vue";
import EcoChartTooltip from "./EcoChartTooltip.vue";
import type { ChartFormat, ChartLegendItem, ChartTooltipData, DivergingDatum } from "./types";
import { useChartHover, useChartWidth } from "./useChart";
import {
	bands,
	barWidth,
	columnDownPath,
	columnPath,
	defaultFormat,
	labelledIndices,
	MINUS,
	niceSpan,
	r1,
	thinEvery,
} from "./utils";

defineOptions({ name: "EcoDivergingBarChart" });

const props = withDefaults(
	defineProps<{
		data: DivergingDatum[];
		/** Words for the side above the line. */
		overLabel?: string;
		/** Words for the side below the line. */
		underLabel?: string;
		/** Full figures for the tooltip and hit labels ("$15,800"). */
		valueFormat?: ChartFormat;
		/** Tick figures without a sign ("$10k"); the chart adds "+" / "−". */
		tickFormat?: ChartFormat;
		height?: number;
		width?: number;
		title?: string;
		subtitle?: string;
		caption?: string;
		ariaLabel?: string;
		legend?: boolean;
		emptyTitle?: string;
		emptyText?: string;
		tooltip?: (index: number) => ChartTooltipData;
	}>(),
	{
		overLabel: "Over budget",
		underLabel: "Under budget",
		legend: true,
		emptyTitle: "Nothing to compare yet",
		emptyText: "Bars appear once a period has both amounts recorded.",
	},
);

const emit = defineEmits<{ "active-change": [index: number | null] }>();

const fig = ref<HTMLElement | null>(null);
const W = useChartWidth(fig, () => 900, () => props.width);
const { active, open, close, focus, tabindexOf, onKeydown } = useChartHover((i) => emit("active-change", i));

const fmt = computed(() => props.valueFormat ?? defaultFormat);
const tickFmt = computed(() => props.tickFormat ?? fmt.value);
const n = computed(() => props.data.length);
const H = computed(() => props.height ?? 240);
const isEmpty = computed(() => n.value === 0);

const layout = computed(() => {
	const narrow = W.value < 480;
	const hi = Math.max(0, ...props.data.map((d) => d.over));
	const lo = Math.max(0, ...props.data.map((d) => d.under));
	const { step, top: vTop, bottom: vBot } = niceSpan(hi, lo);
	const span = vTop + vBot || 1;
	const top = 14;
	const bottom = H.value - 42;
	const y = (v: number) => top + ((vTop - v) / span) * (bottom - top);
	const zero = y(0);
	const ticks: { v: number; y: number; text: string }[] = [];
	for (let v = -vBot; v <= vTop + step * 1e-9; v += step) {
		const vv = Number(v.toPrecision(12));
		const ty = y(vv);
		if (vv !== 0 && Math.abs(ty - zero) < 16) continue;
		const text = vv === 0 ? "0" : vv > 0 ? `+${tickFmt.value(vv)}` : `${MINUS}${tickFmt.value(-vv)}`;
		ticks.push({ v: vv, y: ty, text });
	}
	const longest = Math.max(...ticks.map((t) => t.text.length));
	const padL = Math.max(40, 16 + longest * 8 - (narrow ? 8 : 0));
	const padR = narrow ? 4 : 8;
	const { band, starts } = bands(n.value, padL, W.value - padR);
	return { padL, padR, top, bottom, y, zero, ticks, band, starts };
});

const pts = computed(() => {
	const L = layout.value;
	const bw = barWidth(L.band, 26);
	const every = thinEvery(L.band);
	const keep = labelledIndices(n.value, every);
	let lastYear: string | undefined;
	return props.data.map((d, i) => {
		const start = L.starts[i];
		const bx = start + (L.band - bw) / 2;
		const cx = start + L.band / 2;
		let over = "";
		let overTop = L.zero - 1;
		if (d.over > 0) {
			overTop = Math.min(L.y(d.over), L.zero - 1 - 3);
			over = columnPath(bx, bw, L.zero - 1, overTop);
		}
		let under = "";
		let underEnd = L.zero + 1;
		if (d.under > 0) {
			underEnd = Math.max(L.y(-d.under), L.zero + 1 + 3);
			under = columnDownPath(bx, bw, L.zero + 1, underEnd);
		}
		const show = keep.has(i);
		let year: string | undefined;
		if (show && d.year !== undefined) {
			const yv = String(d.year);
			if (yv !== lastYear) year = yv;
			lastYear = yv;
		}
		return { over, under, cx, start, show, year, on: i === n.value - 1, anchorY: (overTop + underEnd) / 2, half: bw / 2 };
	});
});

const titleOf = (i: number) => {
	const d = props.data[i];
	return d.title ?? (d.year !== undefined ? `${d.label} ${d.year}` : d.label);
};

const hitLabel = (i: number) => {
	const d = props.data[i];
	return `${titleOf(i)}: ${fmt.value(d.over)} ${props.overLabel.toLowerCase()}, ${fmt.value(d.under)} ${props.underLabel.toLowerCase()}.`;
};

function tipFor(i: number): ChartTooltipData {
	if (props.tooltip) return props.tooltip(i);
	const d = props.data[i];
	return {
		title: titleOf(i),
		rows: [
			{ label: props.overLabel, value: d.over > 0 ? `+${fmt.value(d.over)}` : fmt.value(0), slot: 1, key: "sw" },
			{ label: props.underLabel, value: d.under > 0 ? `${MINUS}${fmt.value(d.under)}` : fmt.value(0), slot: 6, key: "sw" },
		],
	};
}

const tip = computed(() => (active.value === null ? null : tipFor(active.value)));
const anchor = computed(() => {
	const i = active.value;
	if (i === null) return null;
	const p = pts.value[i];
	const k = fig.value && fig.value.clientWidth > 0 ? fig.value.clientWidth / W.value : 1;
	return { x: p.cx * k, y: p.anchorY * k, half: p.half * k };
});

const legendItems = computed<ChartLegendItem[]>(() =>
	props.legend
		? [
				{ label: `${props.overLabel}, above the line`, cls: "s1" },
				{ label: `${props.underLabel}, below the line`, cls: "s6" },
			]
		: [],
);

const svgLabel = computed(() => props.ariaLabel ?? props.title ?? "Diverging bar chart");
</script>

<template>
	<ChartFrame
		:title="title"
		:subtitle="subtitle"
		:caption="caption"
		:empty="isEmpty"
		:empty-title="emptyTitle"
		:empty-text="emptyText"
		:empty-height="H - 26"
		:legend="legendItems"
		legend-first
	>
		<template v-if="$slots.head" #head><slot name="head" /></template>
		<template v-if="$slots.actions" #actions><slot name="actions" /></template>
		<template v-if="$slots.footer" #footer><slot name="footer" /></template>
		<div ref="fig" class="chart__fig" style="margin-top: 12px" @keydown="onKeydown">
			<svg class="plot" :viewBox="`0 0 ${W} ${H}`" role="group" :aria-label="svgLabel">
				<g aria-hidden="true">
					<template v-for="t in layout.ticks" :key="t.v">
						<line v-if="t.v !== 0" class="grid" :x1="r1(layout.padL)" :y1="r1(t.y)" :x2="r1(W - layout.padR)" :y2="r1(t.y)" />
						<text class="ytick" :x="r1(layout.padL - 8)" :y="r1(t.y + 4)">{{ t.text }}</text>
					</template>
				</g>
				<template v-for="(p, i) in pts" :key="i">
					<g :class="['pt', active === i ? 'on' : null]">
						<path v-if="p.over" class="bar s1" :d="p.over" />
						<path v-if="p.under" class="bar s6" :d="p.under" />
						<rect
							class="hit"
							:x="r1(p.start)"
							:y="r1(layout.top)"
							:width="r1(layout.band)"
							:height="r1(layout.bottom - layout.top)"
							rx="6"
							:tabindex="tabindexOf(i, pts.length)"
							role="img"
							:aria-label="hitLabel(i)"
							@pointerenter="open(i)"
							@pointerleave="close"
							@focus="focus(i)"
							@blur="close"
						/>
					</g>
					<text v-if="p.show" :class="['xl', p.on ? 'on' : null]" :x="r1(p.cx)" :y="r1(layout.bottom + 18)" aria-hidden="true">{{ data[i].label }}</text>
					<text v-if="p.year" class="xl xl--yr" :x="r1(p.cx)" :y="r1(layout.bottom + 34)" aria-hidden="true">{{ p.year }}</text>
				</template>
				<line class="zero" :x1="r1(layout.padL)" :y1="r1(layout.zero)" :x2="r1(W - layout.padR)" :y2="r1(layout.zero)" aria-hidden="true" />
			</svg>
			<EcoChartTooltip v-bind="tip ?? {}" :open="tip !== null" :anchor="anchor" @close="close" />
		</div>
	</ChartFrame>
</template>
