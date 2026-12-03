<script setup lang="ts">
import { EcoPieChart } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const five = [
	{ label: "Replied", value: 38 },
	{ label: "Awaiting review", value: 24 },
	{ label: "Closed", value: 19 },
	{ label: "Blocked", value: 12 },
	{ label: "Draft", value: 7 },
];
const three = [
	{ label: "Replied", value: 61 },
	{ label: "Awaiting review", value: 27 },
	{ label: "Blocked", value: 12 },
];

const fiveCode = `<EcoPieChart
  :data="[
    { label: 'Replied', value: 38 },
    { label: 'Awaiting review', value: 24 },
    { label: 'Closed', value: 19 },
    { label: 'Blocked', value: 12 },
    { label: 'Draft', value: 7 },
  ]"
  title="Requests by outcome"
  subtitle="August, 100 requests"
  aria-label="Share of requests by outcome"
/>`;
const threeCode = `<EcoPieChart :data="three" :size="200" title="Three parts of a whole" />`;

const fiveCodeReact = `<EcoPieChart
  data={[
    { label: "Replied", value: 38 },
    { label: "Awaiting review", value: 24 },
    { label: "Closed", value: 19 },
    { label: "Blocked", value: 12 },
    { label: "Draft", value: 7 },
  ]}
  title="Requests by outcome"
  subtitle="August, 100 requests"
  ariaLabel="Share of requests by outcome"
/>`;
const threeCodeReact = `<EcoPieChart data={three} size={200} title="Three parts of a whole" />`;

const rows = [
	{ name: "data", type: "ChartSlice[]", description: "Label and value per slice. Past six, the tail is grouped into “Other”." },
	{ name: "size", type: "number", default: "220", description: "viewBox size; the radius is half of it less 6." },
	{ name: "sort", type: "boolean", default: "true", description: "Largest first, clockwise from twelve o'clock." },
	{ name: "legendValue", type: '"percent" | "value"', default: '"percent"', description: "The number beside each legend label." },
	{ name: "valueFormat", type: "(v: number) => string", description: "Formats values in the label and legend." },
	{ name: "title / subtitle / caption / ariaLabel", type: "string", description: "Head and the svg label; every slice's figure is appended to the label." },
	{ name: "emptyTitle / emptyText", type: "string", description: "chart__empty when nothing has a value." },
];
</script>

<template>
	<DocPage
		group="Charts"
		title="Pie chart"
		summary="Part-to-whole at a glance: up to six slices, each a categorical slot, separated by a 2px gap in the surface."
		:components="['EcoPieChart']"
	>
		<DemoBlock title="Five slices" description="Always ship the legend with values: a pie without numbers asks the reader to estimate angles." :code="fiveCode" :react="fiveCodeReact">
			<div style="width: 320px">
				<EcoPieChart :data="five" title="Requests by outcome" subtitle="August, 100 requests" aria-label="Share of requests by outcome" />
			</div>
		</DemoBlock>
		<DemoBlock title="Three slices" description="Use it only when the question is “roughly how is this split” and the parts differ enough to see." :code="threeCode" :react="threeCodeReact">
			<div style="width: 320px">
				<EcoPieChart :data="three" :size="200" title="Three parts of a whole" subtitle="The most a pie should carry without a legend" aria-label="Share of requests by outcome" />
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
