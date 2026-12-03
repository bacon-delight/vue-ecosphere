<script setup lang="ts">
import { EcoStepLineChart } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const usd = (v: number) => `$${v.toFixed(2)}`;
const prices = [
	{ date: "2021-03-01", value: 10.8 },
	{ date: "2022-01-01", value: 11.4 },
	{ date: "2023-04-01", value: 12.1 },
	{ date: "2023-11-01", value: 11.6 },
	{ date: "2024-07-01", value: 12.4 },
	{ date: "2025-02-01", value: 13.2 },
	{ date: "2026-01-01", value: 12.9 },
];
const seats = [8, 8.5, 8.25, 9.1, 9.6, 9.4].map((value) => ({ value }));

const byDate = `<EcoStepLineChart
  :points="[
    { date: '2021-03-01', value: 10.8 },
    { date: '2022-01-01', value: 11.4 },
    { date: '2023-04-01', value: 12.1 },
    { date: '2023-11-01', value: 11.6 },
    { date: '2024-07-01', value: 12.4 },
    { date: '2025-02-01', value: 13.2 },
    { date: '2026-01-01', value: 12.9 },
  ]"
  :value-format="(v) => '$' + v.toFixed(2)"
  unit="per unit"
  axis-label="USD per unit"
  title="Price per unit"
  subtitle="Every agreed change, placed by effective date"
/>`;

const byVersion = `<EcoStepLineChart
  :points="[8, 8.5, 8.25, 9.1, 9.6, 9.4].map((value) => ({ value }))"
  :value-format="(v) => '$' + v.toFixed(2)"
  unit="per seat"
  axis-label="USD per seat"
  title="Price per seat"
  subtitle="By contract version, evenly spaced: the dates are not known"
/>`;

const states = `<EcoStepLineChart :points="[{ date: '2026-01-01', value: 12.9 }]" … />
<EcoStepLineChart :points="[]" empty-text="The line starts when the first price takes effect." />`;

const byDateReact = `<EcoStepLineChart
  points={[
    { date: "2021-03-01", value: 10.8 },
    { date: "2022-01-01", value: 11.4 },
    { date: "2023-04-01", value: 12.1 },
    { date: "2023-11-01", value: 11.6 },
    { date: "2024-07-01", value: 12.4 },
    { date: "2025-02-01", value: 13.2 },
    { date: "2026-01-01", value: 12.9 },
  ]}
  valueFormat={(v) => "$" + v.toFixed(2)}
  unit="per unit"
  axisLabel="USD per unit"
  title="Price per unit"
  subtitle="Every agreed change, placed by effective date"
/>`;

const byVersionReact = `<EcoStepLineChart
  points={[8, 8.5, 8.25, 9.1, 9.6, 9.4].map((value) => ({ value }))}
  valueFormat={(v) => "$" + v.toFixed(2)}
  unit="per seat"
  axisLabel="USD per seat"
  title="Price per seat"
  subtitle="By contract version, evenly spaced: the dates are not known"
/>`;

const statesReact = `<EcoStepLineChart points={[{ date: "2026-01-01", value: 12.9 }]} … />
<EcoStepLineChart points={[]} emptyText="The line starts when the first price takes effect." />`;

const rows = [
	{ name: "points", type: "StepPoint[]", description: "Each an effective date (or a version) and the value from then on." },
	{ name: "unit", type: "string", description: "Words after the value: “per unit”." },
	{ name: "axisLabel", type: "string", description: "The unit at the top left: “USD per unit”." },
	{ name: "xTitle", type: "string", default: '"Effective date" / "Version"', description: "Axis title at the bottom left." },
	{ name: "valueFormat", type: "(v: number) => string", description: "Value labels, ticks, tooltip and hit labels." },
	{ name: "height / width", type: "number", default: "228 / measured", description: "viewBox size. Labels thin to the measured width." },
	{ name: "title / subtitle / caption / ariaLabel", type: "string", description: "Head, closing chart__sub and the svg label." },
	{ name: "emptyTitle / emptyText", type: "string", description: "chart__empty when there are no points." },
	{ name: "tooltip", type: "(i: number) => ChartTooltipData", description: "Override the card for a point." },
];
</script>

<template>
	<DocPage
		group="Charts"
		title="Step line chart"
		summary="A value that holds until it changes — a price, a rate, a tier — drawn step-after with a hollow marker and its value at each change."
		:components="['EcoStepLineChart']"
	>
		<DemoBlock title="By effective date" description="x is proportional to time, so a long gap between changes reads as a long flat. A fall puts its label below the marker." :code="byDate" :react="byDateReact" column>
			<EcoStepLineChart :points="prices" :value-format="usd" unit="per unit" axis-label="USD per unit" title="Price per unit" subtitle="Every agreed change, placed by effective date" />
		</DemoBlock>
		<DemoBlock title="By version" description="When the dates cannot be trusted, space by version, title the axis “Version” and say so in the sub-title." :code="byVersion" :react="byVersionReact" column>
			<EcoStepLineChart :points="seats" :value-format="usd" unit="per seat" axis-label="USD per seat" title="Price per seat" subtitle="By contract version, evenly spaced: the dates are not known" />
		</DemoBlock>
		<DemoBlock title="One point, narrow and empty" description="A single marker and its value with no line; at 360px the labels thin and the markers stay." :code="states" :react="statesReact">
			<div style="display: flex; flex-wrap: wrap; gap: 24px; width: 100%; align-items: flex-start">
				<div style="width: 360px; max-width: 100%">
					<EcoStepLineChart :points="prices" :value-format="usd" unit="per unit" axis-label="USD per unit" title="Price per unit" subtitle="At 360px" />
				</div>
				<div style="flex: 1 1 280px; min-width: 0">
					<EcoStepLineChart :points="[{ date: '2026-01-01', value: 12.9 }]" :value-format="usd" unit="per unit" axis-label="USD per unit" title="Price per unit" subtitle="One price so far" />
				</div>
				<div style="flex: 1 1 280px; min-width: 0">
					<EcoStepLineChart :points="[]" title="Price per unit" empty-text="The line starts when the first price takes effect." />
				</div>
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
