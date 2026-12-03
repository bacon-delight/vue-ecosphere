<script setup lang="ts">
/**
 * StepLineChart — a value that holds until it changes (a price, a rate, a tier), drawn step-after:
 * flat while it applies, a vertical where it changed, a hollow marker with its value at each change.
 * Placed by effective date when every point has a `date` (x proportional to time), otherwise evenly
 * by version. The y axis does not start at zero; it is padded by 40% of the range, never less than
 * 8% of the highest value. Labels thin to the width; every value stays in the tooltip.
 */
import { computed, ref } from "vue";
import ChartFrame from "./ChartFrame.vue";
import EcoChartTooltip from "./EcoChartTooltip.vue";
import type { ChartFormat, ChartTooltipData, StepPoint } from "./types";
import { useChartHover, useChartWidth } from "./useChart";
import { changeText, defaultFormat, r1, stepPath, thinByDistance } from "./utils";

defineOptions({ name: "EcoStepLineChart" });

const props = withDefaults(
	defineProps<{
		points: StepPoint[];
		/** Unit after the value: "per unit". */
		unit?: string;
		/** Axis unit at the top left: "USD per unit". */
		axisLabel?: string;
		/** Axis title at the bottom left. Default: "Effective date" or "Version". */
		xTitle?: string;
		valueFormat?: ChartFormat;
		height?: number;
		width?: number;
		title?: string;
		subtitle?: string;
		caption?: string;
		ariaLabel?: string;
		emptyTitle?: string;
		emptyText?: string;
		tooltip?: (index: number) => ChartTooltipData;
	}>(),
	{ emptyTitle: "No changes yet", emptyText: "The line starts once the first price takes effect." },
);

const emit = defineEmits<{ "active-change": [index: number | null] }>();

const fig = ref<HTMLElement | null>(null);
const W = useChartWidth(fig, () => 900, () => props.width);
const { active, open, close, focus, tabindexOf, onKeydown } = useChartHover((i) => emit("active-change", i));

const fmt = computed(() => props.valueFormat ?? defaultFormat);
const H = computed(() => props.height ?? 228);
const n = computed(() => props.points.length);
const isEmpty = computed(() => n.value === 0);

const toDate = (d: Date | string | undefined) => (d === undefined ? null : d instanceof Date ? d : new Date(d));
const byDate = computed(() => n.value > 0 && props.points.every((p) => p.date !== undefined && !isNaN(toDate(p.date)!.getTime())));
const dayFmt = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const shortFmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

const labelOf = (i: number) => {
	const p = props.points[i];
	if (p.label) return p.label;
	return byDate.value ? shortFmt(toDate(p.date)!) : `v${i + 1}`;
};
const titleOf = (i: number) => {
	const p = props.points[i];
	if (p.title) return p.title;
	return byDate.value ? `From ${dayFmt(toDate(p.date)!)}` : `Version ${i + 1}`;
};

const layout = computed(() => {
	const padL = 64;
	const padR = 16;
	const inset = 28;
	const top = 22;
	const bottom = H.value - 34;
	const vals = props.points.map((p) => p.value);
	const lo = Math.min(...vals);
	const hi = Math.max(...vals);
	const pad = Math.max((hi - lo) * 0.4, Math.abs(hi) * 0.08) || 1;
	const dLo = lo - pad;
	const dHi = hi + pad;
	const yTop = top + 18;
	const yBot = bottom - 18;
	const y = (v: number) => yBot - ((v - dLo) / (dHi - dLo)) * (yBot - yTop);
	const xa = padL + inset;
	const xb = W.value - padR - inset;
	let xs: number[];
	if (n.value === 1) xs = [(xa + xb) / 2];
	else if (byDate.value) {
		const ts = props.points.map((p) => toDate(p.date)!.getTime());
		const t0 = Math.min(...ts);
		const t1 = Math.max(...ts);
		xs = ts.map((t) => (t1 > t0 ? xa + ((t - t0) / (t1 - t0)) * (xb - xa) : (xa + xb) / 2));
	} else xs = props.points.map((_, i) => xa + (i / (n.value - 1)) * (xb - xa));
	const tickVals = byDate.value ? [lo, (lo + hi) / 2, hi] : [lo, hi];
	const ticks = [...new Set(tickVals)].map((v) => ({ v, y: y(v), text: fmt.value(v) }));
	return { padL, padR, top, bottom, xs, y, ticks };
});

const narrow = computed(() => W.value < 480);
const keepVals = computed(() => thinByDistance(layout.value.xs, narrow.value ? 46 : 52));
const keepX = computed(() => thinByDistance(layout.value.xs, byDate.value ? 64 : 28));

const pts = computed(() => {
	const L = layout.value;
	return props.points.map((p, i) => {
		const x = L.xs[i];
		const y = L.y(p.value);
		const prev = i > 0 ? props.points[i - 1].value : null;
		const fall = prev !== null && p.value < prev;
		const left = i === 0 ? L.padL : (L.xs[i - 1] + x) / 2;
		const right = i === n.value - 1 ? W.value - L.padR : (x + L.xs[i + 1]) / 2;
		return { x, y, vy: fall ? y + 20 : y - 12, left, right, text: fmt.value(p.value) };
	});
});

const line = computed(() => (n.value > 1 ? stepPath(pts.value) : ""));

function hitLabel(i: number) {
	const p = props.points[i];
	const u = props.unit ? ` ${props.unit}` : "";
	const prev = i > 0 ? props.points[i - 1].value : null;
	let s = `${titleOf(i)}: ${fmt.value(p.value)}${u}`;
	if (prev === null) s += ", the first price";
	else {
		const d = p.value - prev;
		s += d === 0 ? `, unchanged from ${fmt.value(prev)}` : `, ${d > 0 ? "up" : "down"} ${fmt.value(Math.abs(d))} from ${fmt.value(prev)}`;
	}
	s += ".";
	if (i === n.value - 1 && n.value > 0) s += " Current price.";
	return s;
}

function tipFor(i: number): ChartTooltipData {
	if (props.tooltip) return props.tooltip(i);
	const p = props.points[i];
	const prev = i > 0 ? props.points[i - 1].value : null;
	const next = i < n.value - 1 ? i + 1 : -1;
	let note = "Current price";
	if (next >= 0) {
		const t = titleOf(next);
		note = `Held until ${byDate.value ? t.replace(/^From /, "") : t.charAt(0).toLowerCase() + t.slice(1)}`;
	}
	return {
		title: titleOf(i),
		total: fmt.value(p.value),
		unit: props.unit,
		rows: [{ label: "Change", value: prev === null ? "First price" : changeText(p.value, prev, fmt.value, 1) }],
		note,
	};
}

const tip = computed(() => (active.value === null ? null : tipFor(active.value)));
const anchor = computed(() => {
	const i = active.value;
	if (i === null) return null;
	const k = fig.value && fig.value.clientWidth > 0 ? fig.value.clientWidth / W.value : 1;
	return { x: pts.value[i].x * k, y: pts.value[i].y * k, half: 8 };
});

const svgLabel = computed(() => props.ariaLabel ?? props.title ?? "Step line chart");
</script>

<template>
	<ChartFrame
		:title="title"
		:subtitle="subtitle"
		:caption="caption"
		:empty="isEmpty"
		empty-icon="ri-line-chart-line"
		:empty-title="emptyTitle"
		:empty-text="emptyText"
		:empty-height="H"
	>
		<template v-if="$slots.head" #head><slot name="head" /></template>
		<template v-if="$slots.actions" #actions><slot name="actions" /></template>
		<template v-if="$slots.footer" #footer><slot name="footer" /></template>
		<div ref="fig" class="chart__fig" @keydown="onKeydown">
			<svg :viewBox="`0 0 ${W} ${H}`" role="group" :aria-label="svgLabel">
				<g aria-hidden="true">
					<text v-if="axisLabel" class="ax__lbl" x="0" y="14">{{ axisLabel }}</text>
					<template v-for="t in layout.ticks" :key="t.v">
						<line class="ax" :x1="r1(layout.padL)" :y1="r1(t.y)" :x2="r1(W - layout.padR)" :y2="r1(t.y)" />
						<text class="ax__t ax__t--y" :x="r1(layout.padL - 8)" :y="r1(t.y + 4)">{{ t.text }}</text>
					</template>
					<template v-for="(p, i) in pts" :key="i">
						<text v-if="keepX.has(i)" class="ax__t ax__t--x" :x="r1(p.x)" :y="r1(layout.bottom + 6)">{{ labelOf(i) }}</text>
					</template>
					<text class="ax__lbl" x="0" :y="r1(H - 4)">{{ xTitle ?? (byDate ? "Effective date" : "Version") }}</text>
				</g>
				<g class="s1">
					<path v-if="line" class="mk-line" :d="line" />
					<g v-for="(p, i) in pts" :key="i" :class="active === i ? 'on' : undefined">
						<circle class="mk-dot mk-dot--hollow" :cx="r1(p.x)" :cy="r1(p.y)" r="4" />
						<text v-if="keepVals.has(i)" class="mk-val" :x="r1(p.x)" :y="r1(p.vy)" aria-hidden="true">{{ p.text }}</text>
						<rect
							class="mk-hit"
							:x="r1(p.left)"
							:y="r1(layout.top)"
							:width="r1(p.right - p.left)"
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
				</g>
			</svg>
			<EcoChartTooltip v-bind="tip ?? {}" :open="tip !== null" :anchor="anchor" @close="close" />
		</div>
	</ChartFrame>
</template>
