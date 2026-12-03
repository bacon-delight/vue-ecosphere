<script setup lang="ts">
import { EcoDivergingBarChart } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const raw: [string, number, number, number][] = [
	["May", 2025, 4200, 1800], ["Jun", 2025, 0, 7600], ["Jul", 2025, 6800, 2100], ["Aug", 2025, 12400, 0],
	["Sep", 2025, 3100, 5400], ["Oct", 2025, 0, 9800], ["Nov", 2025, 900, 3300], ["Dec", 2025, 15800, 600],
	["Jan", 2026, 8700, 0], ["Feb", 2026, 2400, 4100], ["Mar", 2026, 0, 12200], ["Apr", 2026, 5600, 2800],
	["May", 2026, 19400, 0], ["Jun", 2026, 7300, 1500], ["Jul", 2026, 300, 6900], ["Aug", 2026, 11200, 200],
	["Sep", 2026, 4600, 3800], ["Oct", 2026, 9800, 2600],
];
const data = raw.map(([label, year, over, under]) => ({
	label,
	year,
	over,
	under,
	title: `${LONG.find((m) => m.startsWith(label))} ${year}`,
}));
const usd = (v: number) => `$${v.toLocaleString("en-US")}`;
const usdK = (v: number) => `$${v / 1000}k`;

const code = `<EcoDivergingBarChart
  :data="[
    { label: 'May', year: 2025, over: 4200, under: 1800, title: 'May 2025' },
    { label: 'Jun', year: 2025, over: 0, under: 7600, title: 'June 2025' },
    …
    { label: 'Oct', year: 2026, over: 9800, under: 2600, title: 'October 2026' },
  ]"
  over-label="Over budget"
  under-label="Under budget"
  :value-format="(v) => '$' + v.toLocaleString('en-US')"
  :tick-format="(v) => '$' + v / 1000 + 'k'"
  title="Spend against budget"
  subtitle="By month, May 2025 – October 2026"
/>`;

const narrow = `<div style="width:360px">
  <EcoDivergingBarChart :data="data" :height="216" … />
</div>`;

const codeReact = `<EcoDivergingBarChart
  data={[
    { label: "May", year: 2025, over: 4200, under: 1800, title: "May 2025" },
    { label: "Jun", year: 2025, over: 0, under: 7600, title: "June 2025" },
    …
    { label: "Oct", year: 2026, over: 9800, under: 2600, title: "October 2026" },
  ]}
  overLabel="Over budget"
  underLabel="Under budget"
  valueFormat={(v) => "$" + v.toLocaleString("en-US")}
  tickFormat={(v) => "$" + v / 1000 + "k"}
  title="Spend against budget"
  subtitle="By month, May 2025 – October 2026"
/>`;

const narrowReact = `<div style={{ width: 360 }}>
  <EcoDivergingBarChart data={data} height={216} … />
</div>`;

const rows = [
	{ name: "data", type: "DivergingDatum[]", description: "Per period: label, both amounts as positive numbers, the year and a long title." },
	{ name: "overLabel / underLabel", type: "string", default: '"Over budget" / "Under budget"', description: "Words for each side, used in the legend, the tooltip and every hit label." },
	{ name: "valueFormat", type: "(v: number) => string", description: "Full figures (“$15,800”)." },
	{ name: "tickFormat", type: "(v: number) => string", description: "Unsigned tick figures; the chart adds + and a true minus." },
	{ name: "height / width", type: "number", default: "240 / measured", description: "viewBox size; labels thin from the measured width, counted back from the latest." },
	{
		name: "title / subtitle / caption / ariaLabel",
		type: "string",
		description: "Head, closing chart__sub and the svg label. Slot actions holds the Chart | Table toggle.",
		react: { description: "Head, closing chart__sub and the svg label. The actions prop (ReactNode) holds the Chart | Table toggle." },
	},
	{ name: "emptyTitle / emptyText", type: "string", description: "chart__empty when there is no data." },
];
</script>

<template>
	<DocPage
		group="Charts"
		title="Diverging bar chart"
		summary="Two opposed amounts per period, growing up and down from one strong zero line on one shared scale."
		:components="['EcoDivergingBarChart']"
	>
		<DemoBlock
			title="Over and under, by month"
			description="Over in s1, under in s6: one blue and one neutral, never red and green. A tiny amount still draws a 3px stub; the exact figure is in the tooltip."
			:code="code" :react="codeReact"
			column
		>
			<EcoDivergingBarChart
				:data="data"
				:value-format="usd"
				:tick-format="usdK"
				title="Spend against budget"
				subtitle="By month, May 2025 – October 2026"
			/>
		</DemoBlock>
		<DemoBlock title="Narrow and empty" description="At 360px every third month is labelled and the legend wraps." :code="narrow" :react="narrowReact">
			<div style="display: flex; flex-wrap: wrap; gap: 24px; width: 100%; align-items: flex-start">
				<div style="width: 360px; max-width: 100%">
					<EcoDivergingBarChart :data="data" :height="216" :value-format="usd" :tick-format="usdK" title="Spend against budget" subtitle="At 360px: every third month" />
				</div>
				<div style="flex: 1 1 320px; min-width: 0">
					<EcoDivergingBarChart
						:data="[]"
						title="Spend against budget"
						subtitle="No data"
						empty-title="Nothing to compare yet"
						empty-text="Bars appear once a month has both a budget and recorded spend."
					/>
				</div>
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
