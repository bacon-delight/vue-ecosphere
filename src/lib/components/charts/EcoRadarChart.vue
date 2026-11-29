<script setup lang="ts">
/**
 * RadarChart — a profile across five to seven measures on one shared scale: a web of four rings
 * and a spoke per axis, each series a 2px outline over a 14% wash in its slot. At most two series;
 * every axis must point the same way (higher is better). It answers "what is this profile",
 * never "which measure is largest" — for ranking, use a bar chart. Keep the axis order fixed.
 */
import { computed } from "vue";
import ChartFrame from "./ChartFrame.vue";
import type { ChartFormat, ChartLegendItem, RadarSeries } from "./types";
import { defaultFormat, pointsAttr, polar, r1, slotClass } from "./utils";

defineOptions({ name: "EcoRadarChart" });

const props = withDefaults(
	defineProps<{
		/** Five to seven measure names, clockwise from twelve o'clock. */
		axes: string[];
		/** One or two shapes. */
		series: RadarSeries[];
		/** The shared scale's top (default 100). */
		max?: number;
		/** viewBox size; the web's radius is half of it less 38. */
		size?: number;
		/** Rings on the web. */
		rings?: number;
		/** Legend figure per series. Default: the mean score, rounded. */
		legendValue?: (s: RadarSeries) => string;
		valueFormat?: ChartFormat;
		title?: string;
		subtitle?: string;
		caption?: string;
		ariaLabel?: string;
		legend?: boolean;
		emptyTitle?: string;
		emptyText?: string;
	}>(),
	{ max: 100, size: 260, rings: 4, legend: true, emptyTitle: "No scores yet", emptyText: "The profile appears once every measure has a score." },
);

const fmt = computed(() => props.valueFormat ?? defaultFormat);
const c = computed(() => props.size / 2);
const R = computed(() => props.size / 2 - 38);
const n = computed(() => props.axes.length);
const angle = (i: number) => (i * 360) / n.value;
const isEmpty = computed(() => n.value < 3 || !props.series.length);

const webs = computed(() =>
	Array.from({ length: props.rings }, (_, k) =>
		pointsAttr(props.axes.map((_, i) => polar(c.value, c.value, (R.value * (k + 1)) / props.rings, angle(i)))),
	),
);
const spokes = computed(() =>
	props.axes.map((name, i) => {
		const end = polar(c.value, c.value, R.value, angle(i));
		const lab = polar(c.value, c.value, R.value + 18, angle(i));
		return { name, end, lab };
	}),
);
const shapes = computed(() =>
	props.series.slice(0, 2).map((s, j) => ({
		name: s.name,
		cls: slotClass(s.slot, j),
		points: pointsAttr(
			props.axes.map((_, i) => polar(c.value, c.value, (Math.max(0, Math.min(props.max, s.values[i] ?? 0)) / props.max) * R.value, angle(i))),
		),
	})),
);
const mean = (s: RadarSeries) => Math.round(s.values.reduce((t, v) => t + v, 0) / Math.max(1, s.values.length));
const legendItems = computed<ChartLegendItem[]>(() =>
	props.legend && props.series.length >= 2
		? props.series.slice(0, 2).map((s, j) => ({
				label: s.name,
				cls: slotClass(s.slot, j),
				n: props.legendValue ? props.legendValue(s) : fmt.value(mean(s)),
			}))
		: [],
);
const label = computed(() => {
	const base = props.ariaLabel ?? props.title ?? "Radar chart";
	const parts = props.series
		.slice(0, 2)
		.map((s) => `${s.name}: ${props.axes.map((a, i) => `${a} ${fmt.value(s.values[i] ?? 0)}`).join(", ")}`);
	return `${base}, out of ${fmt.value(props.max)}. ${parts.join(". ")}.`;
});
</script>

<template>
	<ChartFrame
		:title="title"
		:subtitle="subtitle"
		:caption="caption"
		:empty="isEmpty"
		empty-icon="ri-radar-line"
		:empty-title="emptyTitle"
		:empty-text="emptyText"
		:empty-height="size"
		:legend="legendItems"
	>
		<template v-if="$slots.head" #head><slot name="head" /></template>
		<template v-if="$slots.actions" #actions><slot name="actions" /></template>
		<template v-if="$slots.footer" #footer><slot name="footer" /></template>
		<div class="chart__fig">
			<svg :viewBox="`0 0 ${size} ${size}`" role="img" :aria-label="label">
				<polygon v-for="(w, k) in webs" :key="k" class="radar__web" :points="w" />
				<template v-for="s in spokes" :key="s.name">
					<line class="radar__spoke" :x1="r1(c)" :y1="r1(c)" :x2="r1(s.end.x)" :y2="r1(s.end.y)" />
					<text class="radar__t" :x="r1(s.lab.x)" :y="r1(s.lab.y + 4)">{{ s.name }}</text>
				</template>
				<g v-for="s in shapes" :key="s.name" :class="s.cls">
					<title>{{ s.name }}</title>
					<polygon class="radar__area" :points="s.points" />
					<polygon class="radar__line" :points="s.points" />
				</g>
			</svg>
		</div>
	</ChartFrame>
</template>
