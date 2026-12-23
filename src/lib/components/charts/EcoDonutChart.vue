<script setup lang="ts">
/**
 * DonutChart — a pie with its middle given back: the same part-to-whole reading plus the total
 * the slices add up to (or the one ratio the ring is about) in `donut__n`, with its label in
 * `donut__l`. Six slices at most, never for comparing close values, always a legend with numbers.
 * For a single ratio against a limit, pass two slices and give the remainder `slot: "rest"`.
 */
import { computed } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import { useFirstShow } from "../../composables/useFirstShow";
import ChartFrame from "./ChartFrame.vue";
import type { ChartFormat, ChartLegendItem, ChartSlice } from "./types";
import { defaultFormat, donutPath, prepareSlices } from "./utils";

defineOptions({ name: "EcoDonutChart" });

const props = withDefaults(
	defineProps<{
		data: ChartSlice[];
		/** The figure in the hole. Default: the sum of the slices. */
		total?: string | number;
		/** The small caps line under it: "Requests", "of 500". */
		centerLabel?: string;
		size?: number;
		sort?: boolean;
		legendValue?: "percent" | "value";
		valueFormat?: ChartFormat;
		title?: string;
		subtitle?: string;
		caption?: string;
		ariaLabel?: string;
		legend?: boolean;
		emptyTitle?: string;
		emptyText?: string;
		/** Draw in once, when the chart first appears with data. Read at mount; never under reduced motion. */
		drawIn?: boolean;
	}>(),
	{ size: 220, sort: true, legendValue: "percent", legend: true, emptyTitle: "No data yet", emptyText: "The ring appears once there is something to split." },
);

const fmt = computed(() => props.valueFormat ?? defaultFormat);
const slices = computed(() => prepareSlices(props.data, props.sort));
const drawing = useFirstShow(() => props.drawIn, () => slices.value.length > 0);
const maskId = useEcoId("donut");
const c = computed(() => props.size / 2);
const ro = computed(() => props.size / 2 - 6);
const ri = computed(() => ro.value - Math.round(ro.value * 0.345));
const pct = (p: number) => `${Math.round(p)}%`;
const sum = computed(() => slices.value.reduce((t, s) => t + s.value, 0));
const centre = computed(() => (props.total === undefined ? fmt.value(sum.value) : typeof props.total === "number" ? fmt.value(props.total) : props.total));

const paths = computed(() =>
	slices.value.map((s) => ({
		...s,
		d: donutPath(c.value, c.value, ro.value, ri.value, s.start, s.end),
		t: `${s.label}: ${fmt.value(s.value)} (${pct(s.pct)})`,
	})),
);
const legendItems = computed<ChartLegendItem[]>(() =>
	props.legend
		? slices.value.map((s) => ({ label: s.label, cls: s.cls, n: props.legendValue === "value" ? fmt.value(s.value) : pct(s.pct) }))
		: [],
);
const label = computed(
	() =>
		`${props.ariaLabel ?? props.title ?? "Donut chart"}: ${centre.value}${props.centerLabel ? ` ${props.centerLabel.toLowerCase()}` : ""}. ${paths.value.map((p) => p.t).join(", ")}.`,
);
</script>

<template>
	<ChartFrame
		:class="{ 'is-drawing': drawing }"
		:title="title"
		:subtitle="subtitle"
		:caption="caption"
		:empty="!slices.length"
		empty-icon="ri-donut-chart-line"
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
				<!-- While drawing in: one thick circle, dashed on from twelve o'clock, uncovers the slices. -->
				<mask v-if="drawing" :id="maskId" class="donut__draw" maskUnits="userSpaceOnUse" x="0" y="0" :width="size" :height="size">
					<circle :cx="c" :cy="c" :r="(ro + ri) / 2" :stroke-width="ro - ri + 4" pathLength="1" :transform="`rotate(-90 ${c} ${c})`" />
				</mask>
				<g v-for="p in paths" :key="p.label" :class="p.cls" :mask="drawing ? `url(#${maskId})` : undefined">
					<title>{{ p.t }}</title>
					<path class="pie__s" :d="p.d" />
				</g>
				<text class="donut__n" :x="c.toFixed(1)" :y="(c + 2).toFixed(1)" aria-hidden="true">{{ centre }}</text>
				<text v-if="centerLabel" class="donut__l" :x="c.toFixed(1)" :y="(c + 20).toFixed(1)" aria-hidden="true">{{ centerLabel }}</text>
			</svg>
		</div>
	</ChartFrame>
</template>
