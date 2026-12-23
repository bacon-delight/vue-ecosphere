<script setup lang="ts">
import { ref } from "vue";
import { EcoDonutChart } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const outcomes = [
	{ label: "Replied", value: 38 },
	{ label: "Awaiting review", value: 24 },
	{ label: "Closed", value: 19 },
	{ label: "Blocked", value: 12 },
	{ label: "Draft", value: 7 },
];
const usage = [
	{ label: "Used", value: 360 },
	{ label: "Remaining", value: 140, slot: "rest" as const },
];

const totalCode = `<EcoDonutChart
  :data="[
    { label: 'Replied', value: 38 },
    { label: 'Awaiting review', value: 24 },
    { label: 'Closed', value: 19 },
    { label: 'Blocked', value: 12 },
    { label: 'Draft', value: 7 },
  ]"
  center-label="Requests"
  title="Requests by outcome"
  subtitle="August"
/>`;
const ratioCode = `<EcoDonutChart
  :data="[{ label: 'Used', value: 360 }, { label: 'Remaining', value: 140, slot: 'rest' }]"
  total="72%"
  center-label="of 500"
  legend-value="value"
  :size="200"
  title="Plan usage"
  subtitle="Resets on the 1st"
/>`;

const totalCodeReact = `<EcoDonutChart
  data={[
    { label: "Replied", value: 38 },
    { label: "Awaiting review", value: 24 },
    { label: "Closed", value: 19 },
    { label: "Blocked", value: 12 },
    { label: "Draft", value: 7 },
  ]}
  centerLabel="Requests"
  title="Requests by outcome"
  subtitle="August"
/>`;
const ratioCodeReact = `<EcoDonutChart
  data={[{ label: "Used", value: 360 }, { label: "Remaining", value: 140, slot: "rest" }]}
  total="72%"
  centerLabel="of 500"
  legendValue="value"
  size={200}
  title="Plan usage"
  subtitle="Resets on the 1st"
/>`;

/** A new key mounts the chart again, so it draws again. */
const drawRun = ref(0);
const drawsIn = `<EcoDonutChart :data="outcomes" center-label="Requests" draw-in />`;
const drawsInReact = `// Not in react-ecosphere yet.`;

const rows = [
	{ name: "data", type: "ChartSlice[]", description: "Label, value and optional slot per slice (six at most)." },
	{ name: "total", type: "string | number", default: "the sum", description: "The figure in the hole (donut__n): the total, or the one ratio the ring is about." },
	{ name: "centerLabel", type: "string", description: "The small caps line under it (donut__l)." },
	{ name: "size", type: "number", default: "220", description: "viewBox size." },
	{ name: "sort", type: "boolean", default: "true", description: "Largest first, clockwise from twelve o'clock." },
	{ name: "legendValue", type: '"percent" | "value"', default: '"percent"', description: "The number beside each legend label." },
	{ name: "valueFormat", type: "(v: number) => string", description: "Formats values and the default total." },
	{ name: "title / subtitle / caption / ariaLabel", type: "string", description: "Head and the svg label." },
	{ name: "emptyTitle / emptyText", type: "string", description: "chart__empty when nothing has a value." },
	{ name: "drawIn", type: "boolean", default: "false", description: "Draw in once, when the chart first appears. Never under reduced motion.", react: false as const },
];
</script>

<template>
	<DocPage
		group="Charts"
		title="Donut chart"
		summary="A pie with its middle given back: the same part-to-whole reading, plus room for the total the slices add up to."
		:components="['EcoDonutChart']"
	>
		<DemoBlock title="Donut with a total" description="The centre figure takes --font-num like every other number, and it is never a decoration." :code="totalCode" :react="totalCodeReact">
			<div style="width: 320px">
				<EcoDonutChart :data="outcomes" center-label="Requests" title="Requests by outcome" subtitle="August" aria-label="Share of requests by outcome" />
			</div>
		</DemoBlock>
		<DemoBlock title="One ratio" description="Pick the donut over a meter when the remainder matters as much as the used part; the remainder takes s-rest." :code="ratioCode" :react="ratioCodeReact">
			<div style="width: 320px">
				<EcoDonutChart :data="usage" total="72%" center-label="of 500" legend-value="value" :size="200" title="Plan usage" subtitle="Resets on the 1st" aria-label="Plan usage" />
			</div>
		</DemoBlock>
		<DemoBlock title="Draws in" description="With draw-in the ring fills once, clockwise from the top." :code="drawsIn" :react="drawsInReact" column>
				<div style="width: 320px; max-width: 100%">
					<EcoDonutChart :key="drawRun" :data="outcomes" center-label="Requests" title="Requests by outcome" draw-in />
				</div>
			<button class="btn btn--secondary btn--sm" style="align-self: flex-start" type="button" @click="drawRun++">Draw again</button>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
