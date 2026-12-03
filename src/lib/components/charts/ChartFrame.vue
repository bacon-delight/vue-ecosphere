<script setup lang="ts">
/**
 * Internal frame shared by the charts: `chart` → optional `chart__head` (title, sub-title,
 * actions slot) → the figure, or `chart__empty` at the chart's height so the card does not
 * jump → `legend legend--row` → optional caption. Not exported.
 */
import type { ChartLegendItem } from "./types";

defineOptions({ name: "ChartFrame" });

withDefaults(
	defineProps<{
		title?: string;
		subtitle?: string;
		/** A bare `h3.chart__t` with no head (small multiples). */
		bare?: boolean;
		empty?: boolean;
		emptyIcon?: string;
		emptyTitle?: string;
		emptyText?: string;
		emptyHeight?: number;
		legend?: ChartLegendItem[];
		/** Put the legend above the figure (DivergingBarChart names both sides first). */
		legendFirst?: boolean;
		caption?: string;
	}>(),
	{ emptyIcon: "ri-bar-chart-2-line", emptyTitle: "No data yet", legend: () => [] },
);
</script>

<template>
	<div class="chart">
		<slot name="head">
			<h3 v-if="bare && title" class="chart__t">{{ title }}</h3>
			<div v-else-if="title || subtitle || $slots.actions" class="chart__head">
				<div>
					<h3 v-if="title" class="chart__t">{{ title }}</h3>
					<p v-if="subtitle" class="chart__sub">{{ subtitle }}</p>
				</div>
				<slot name="actions" />
			</div>
		</slot>
		<div v-if="empty" class="chart__empty" :style="emptyHeight ? `min-height:${emptyHeight}px` : undefined">
			<i :class="emptyIcon" aria-hidden="true"></i>
			<p><strong>{{ emptyTitle }}</strong></p>
			<p v-if="emptyText">{{ emptyText }}</p>
		</div>
		<template v-else>
			<!-- Legend above the plot: wrapped with the figure, as in the artifact, so the figure's own
			     12px margin sets the gap instead of adding to the .chart flex gap. -->
			<div v-if="legendFirst && legend.length">
				<div class="legend legend--row" style="margin-top: 0">
					<div v-for="(l, li) in legend" :key="li" class="legend__row" :class="l.cls" :style="l.style">
						<span :class="l.key === 'key' ? 'legend__key' : 'legend__sw'"></span>
						<span class="legend__label">{{ l.label }}</span>
						<span v-if="l.n" class="legend__n">{{ l.n }}</span>
					</div>
				</div>
				<slot />
			</div>
			<slot v-else />
			<div v-if="!legendFirst && legend.length" class="legend legend--row">
				<div v-for="(l, li) in legend" :key="li" class="legend__row" :class="l.cls" :style="l.style">
					<span :class="l.key === 'key' ? 'legend__key' : 'legend__sw'"></span>
					<span class="legend__label">{{ l.label }}</span>
					<span v-if="l.n" class="legend__n">{{ l.n }}</span>
				</div>
			</div>
		</template>
		<p v-if="caption" class="chart__sub">{{ caption }}</p>
		<slot name="footer" />
	</div>
</template>
