<script setup lang="ts">
import { EcoRadarChart } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const axes = ["Speed", "Accuracy", "Coverage", "Cost", "Support", "Uptime"];
const thisQuarter = { name: "This quarter", values: [82, 74, 64, 58, 88, 92] };
const lastQuarter = { name: "Last quarter", values: [66, 70, 52, 64, 72, 86] };

const two = `<EcoRadarChart
  :axes="['Speed', 'Accuracy', 'Coverage', 'Cost', 'Support', 'Uptime']"
  :series="[
    { name: 'This quarter', values: [82, 74, 64, 58, 88, 92] },
    { name: 'Last quarter', values: [66, 70, 52, 64, 72, 86] },
  ]"
  title="Service profile"
  subtitle="Six measures, each scored out of 100"
/>`;
const one = `<EcoRadarChart :axes="axes" :series="[thisQuarter]" :size="240" title="This quarter" />`;

const twoReact = `<EcoRadarChart
  axes={["Speed", "Accuracy", "Coverage", "Cost", "Support", "Uptime"]}
  series={[
    { name: "This quarter", values: [82, 74, 64, 58, 88, 92] },
    { name: "Last quarter", values: [66, 70, 52, 64, 72, 86] },
  ]}
  title="Service profile"
  subtitle="Six measures, each scored out of 100"
/>`;
const oneReact = `<EcoRadarChart axes={axes} series={[thisQuarter]} size={240} title="This quarter" />`;

const rows = [
	{ name: "axes", type: "string[]", description: "Five to seven measures, clockwise from twelve o'clock. Keep the order fixed between charts." },
	{ name: "series", type: "RadarSeries[]", description: "One or two shapes on the shared scale; higher is better on every axis." },
	{ name: "max", type: "number", default: "100", description: "Top of the shared scale." },
	{ name: "size", type: "number", default: "260", description: "viewBox size; the web's radius is half of it less 38." },
	{ name: "rings", type: "number", default: "4", description: "Rings on the web." },
	{ name: "legendValue", type: "(s: RadarSeries) => string", default: "mean score", description: "The figure beside each legend label." },
	{ name: "title / subtitle / caption / ariaLabel", type: "string", description: "Head and the svg label; every score is appended to the label." },
];
</script>

<template>
	<DocPage
		group="Charts"
		title="Radar chart"
		summary="A profile across a handful of measures on one scale: a web of rings and spokes, each series a 2px outline over a 14% wash."
		:components="['EcoRadarChart']"
	>
		<DemoBlock title="Two shapes" description="It answers “what is this profile” and “how has it shifted”, never “which measure is largest”." :code="two" :react="twoReact">
			<div style="width: 340px">
				<EcoRadarChart :axes="axes" :series="[thisQuarter, lastQuarter]" title="Service profile" subtitle="Six measures, each scored out of 100" aria-label="Service profile across six measures" />
			</div>
		</DemoBlock>
		<DemoBlock title="One shape" description="One shape is easier to read than two; a third turns it into a tangle." :code="one" :react="oneReact">
			<div style="width: 320px">
				<EcoRadarChart :axes="axes" :series="[thisQuarter]" :size="240" title="This quarter" subtitle="One shape is easier to read than two" aria-label="Service profile across six measures" />
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
