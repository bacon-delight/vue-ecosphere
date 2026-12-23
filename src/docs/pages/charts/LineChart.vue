<script setup lang="ts">
import { ref } from "vue";
import { EcoLineChart } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const months = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];
const titles = ["March", "April", "May", "June", "July", "August", "September", "October"].map((m) => `${m} 2026`);
const series = [
	{ name: "Replied", values: [42, 48, 45, 58, 62, 71, 69, 78] },
	{ name: "Awaiting review", values: [30, 28, 33, 31, 36, 34, 38, 41] },
	{ name: "Blocked", values: [18, 22, 16, 19, 14, 12, 15, 11] },
];

const three = `<EcoLineChart
  :labels="['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']"
  :series="[
    { name: 'Replied', values: [42, 48, 45, 58, 62, 71, 69, 78] },
    { name: 'Awaiting review', values: [30, 28, 33, 31, 36, 34, 38, 41] },
    { name: 'Blocked', values: [18, 22, 16, 19, 14, 12, 15, 11] },
  ]"
  title="Requests by outcome"
  subtitle="March – October"
/>`;

const emphasis = `<EcoLineChart
  :labels="months"
  :series="series"
  emphasis="Blocked"
  title="Blocked requests"
  subtitle="The one series the story is about; the rest are context"
  caption="Eleven in October, down from twenty-two in April."
/>`;

const threeReact = `<EcoLineChart
  labels={["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"]}
  series={[
    { name: "Replied", values: [42, 48, 45, 58, 62, 71, 69, 78] },
    { name: "Awaiting review", values: [30, 28, 33, 31, 36, 34, 38, 41] },
    { name: "Blocked", values: [18, 22, 16, 19, 14, 12, 15, 11] },
  ]}
  title="Requests by outcome"
  subtitle="March – October"
/>`;

const emphasisReact = `<EcoLineChart
  labels={months}
  series={series}
  emphasis="Blocked"
  title="Blocked requests"
  subtitle="The one series the story is about; the rest are context"
  caption="Eleven in October, down from twenty-two in April."
/>`;

const classes = ["Class 8-A Mathematics", "Class 8-B Mathematics", "Class 8-C Mathematics", "Class 8-D Mathematics", "Class 8-E Mathematics"];
const averages = [{ name: "Average", values: [61, 64, 58, 70, 66] }];
const longNames = `<EcoLineChart
  :labels="['Class 8-A Mathematics', 'Class 8-B Mathematics', 'Class 8-C Mathematics', 'Class 8-D Mathematics', 'Class 8-E Mathematics']"
  :series="[{ name: 'Average', values: [61, 64, 58, 70, 66] }]"
  title="Average by class"
/>`;
const longNamesReact = `// Not in react-ecosphere yet.`;

/** A new key mounts the chart again, so it draws again. */
const drawRun = ref(0);
const drawsIn = `<EcoLineChart :labels="months" :series="series" draw-in />`;
const drawsInReact = `// Not in react-ecosphere yet.`;

const rows = [
	{ name: "labels", type: "string[]", description: "x labels. Thinned, and cut with “…” when needed, by their real width; each is whole in the tooltip." },
	{ name: "series", type: "ChartSeries[]", description: "Two to four series in slot order. One y-axis only. A null is a gap, and a value between two gaps is a point." },
	{ name: "emphasis", type: "number | string", description: "The series the story is about; the rest take --text-disabled and lose their labels." },
	{ name: "endLabels", type: "boolean", default: "four series or fewer", description: "The value beside each line's last point." },
	{ name: "titles", type: "string[]", description: "Long period names for the ChartTooltip." },
	{ name: "valueFormat / tickFormat", type: "(v: number) => string", description: "Figures and y ticks." },
	{ name: "height / width", type: "number", default: "240 / measured", description: "viewBox size." },
	{ name: "title / subtitle / caption / ariaLabel", type: "string", description: "Head, closing chart__sub and the svg label." },
	{ name: "legend", type: "boolean", default: "true", description: "A line-key legend from two series, with each line's latest value." },
	{ name: "@active-change", type: "(i: number | null)", description: "The period under the pointer or focus." },
	{ name: "drawIn", type: "boolean", default: "false", description: "Draw in once, when the chart first appears. Never under reduced motion.", react: false as const },
];
</script>

<template>
	<DocPage
		group="Charts"
		title="Line chart"
		summary="Change over time: a 2px line per series, a dot on the last point and the value beside it."
		:components="['EcoLineChart']"
	>
		<DemoBlock title="Three series" description="Label the end of each line rather than every point; the axis carries the rest. Focus a month for every series' value." :code="three" :react="threeReact" column>
			<EcoLineChart :labels="months" :titles="titles" :series="series" title="Requests by outcome" subtitle="March – October" aria-label="Requests by outcome, March to October" />
		</DemoBlock>
		<DemoBlock title="Emphasis" description="One line in its slot colour, the rest in --text-disabled: almost always clearer than several colours competing." :code="emphasis" :react="emphasisReact" column>
			<EcoLineChart
				:labels="months"
				:titles="titles"
				:series="series"
				emphasis="Blocked"
				:legend="false"
				title="Blocked requests"
				subtitle="The one series the story is about; the rest are context"
				caption="Eleven in October, down from twenty-two in April."
			/>
		</DemoBlock>
		<DemoBlock title="Long names" description="Names that would touch are cut and thinned to their room. Hover or focus a point to read its name whole." :code="longNames" :react="longNamesReact" column>
			<div style="width: 320px; max-width: 100%">
				<EcoLineChart :labels="classes" :series="averages" title="Average by class" />
			</div>
		</DemoBlock>
		<DemoBlock title="Draws in" description="With draw-in the lines run from the first period to the last, then their figures appear." :code="drawsIn" :react="drawsInReact" column>
			<EcoLineChart :key="drawRun" :labels="months" :titles="titles" :series="series" title="Requests by outcome" draw-in />
			<button class="btn btn--secondary btn--sm" style="align-self: flex-start" type="button" @click="drawRun++">Draw again</button>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
