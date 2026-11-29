<script setup lang="ts">
/**
 * PieChart — part-to-whole at a glance: up to six slices, each a categorical slot, separated by a
 * 2px gap in the surface. Slices run clockwise from twelve o'clock, largest first. Past six, the
 * tail is grouped into "Other". Always ships the legend with numbers beside it: a pie without
 * numbers asks the reader to estimate angles. For "which is bigger", use a bar chart.
 */
import { computed } from "vue";
import ChartFrame from "./ChartFrame.vue";
import type { ChartFormat, ChartLegendItem, ChartSlice } from "./types";
import { defaultFormat, piePath, prepareSlices } from "./utils";

defineOptions({ name: "EcoPieChart" });

const props = withDefaults(
	defineProps<{
		data: ChartSlice[];
		/** viewBox size; the radius is half of it less 6. */
		size?: number;
		/** Largest first (default). Turn off when the categories carry an order. */
		sort?: boolean;
		/** What the legend prints beside each label. */
		legendValue?: "percent" | "value";
		valueFormat?: ChartFormat;
		title?: string;
		subtitle?: string;
		caption?: string;
		ariaLabel?: string;
		legend?: boolean;
		emptyTitle?: string;
		emptyText?: string;
	}>(),
	{ size: 220, sort: true, legendValue: "percent", legend: true, emptyTitle: "No data yet", emptyText: "Slices appear once there is something to split." },
);

const fmt = computed(() => props.valueFormat ?? defaultFormat);
const slices = computed(() => prepareSlices(props.data, props.sort));
const c = computed(() => props.size / 2);
const r = computed(() => props.size / 2 - 6);
const pct = (p: number) => `${Math.round(p)}%`;

const paths = computed(() =>
	slices.value.map((s) => ({ ...s, d: piePath(c.value, c.value, r.value, s.start, s.end), t: `${s.label}: ${fmt.value(s.value)} (${pct(s.pct)})` })),
);
const legendItems = computed<ChartLegendItem[]>(() =>
	props.legend
		? slices.value.map((s) => ({ label: s.label, cls: s.cls, n: props.legendValue === "value" ? fmt.value(s.value) : pct(s.pct) }))
		: [],
);
const label = computed(() => `${props.ariaLabel ?? props.title ?? "Pie chart"}: ${paths.value.map((p) => p.t).join(", ")}.`);
</script>

<template>
	<ChartFrame
		:title="title"
		:subtitle="subtitle"
		:caption="caption"
		:empty="!slices.length"
		empty-icon="ri-pie-chart-line"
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
				<g v-for="p in paths" :key="p.label" :class="p.cls">
					<title>{{ p.t }}</title>
					<path class="pie__s" :d="p.d" />
				</g>
			</svg>
		</div>
	</ChartFrame>
</template>
