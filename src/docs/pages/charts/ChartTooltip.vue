<script setup lang="ts">
import { EcoBarChart, EcoChartTooltip } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const year = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];
const yearTitles = ["November 2025", "December 2025", "January 2026", "February 2026", "March 2026", "April 2026", "May 2026", "June 2026", "July 2026", "August 2026", "September 2026", "October 2026"];
const revenue = [
	{ name: "Hardware", values: [31200, 29800, 27400, 30600, 33100, 34800, 32500, 36200, 37900, 35400, 38800, 41200] },
	{ name: "Services", values: [14600, 15200, 13900, 16100, 17400, 16800, 18300, 19100, 18600, 20400, 21300, 22100] },
	{ name: "Support", values: [8200, 8400, 8100, 8900, 9300, 9100, 9800, 10200, 10400, 10600, 11100, 11600] },
];
const usd = (v: number) => `$${v.toLocaleString("en-US")}`;
const usdK = (v: number) => `$${Number((v / 1000).toFixed(1))}k`;

const stackRows = [
	{ label: "Support", value: "$11,600", slot: 3 as const },
	{ label: "Services", value: "$22,100", slot: 2 as const },
	{ label: "Hardware", value: "$41,200", slot: 1 as const },
];
const lineRows = [
	{ label: "Replied", value: "702", slot: 1 as const, key: "key" as const },
	{ label: "Awaiting review", value: "411", slot: 2 as const, key: "key" as const },
	{ label: "Blocked", value: "171", slot: 3 as const, key: "key" as const },
];
const signedRows = [
	{ label: "Over budget", value: "+$15,800", slot: 1 as const },
	{ label: "Under budget", value: "−$600", slot: 6 as const },
];

const inChart = `<!-- Every chart opens its own card on hover and focus; Escape closes it. -->
<EcoBarChart
  :labels="year"
  :titles="yearTitles"
  :series="revenue"
  :value-format="(v) => '$' + v.toLocaleString('en-US')"
  :height="270"
  title="Revenue by product family"
/>`;

const alone = `<EcoChartTooltip inline title="October 2026" total="$74,900" unit="total" :rows="[
  { label: 'Support', value: '$11,600', slot: 3 },
  { label: 'Services', value: '$22,100', slot: 2 },
  { label: 'Hardware', value: '$41,200', slot: 1 },
]" />
<EcoChartTooltip inline title="Week of 12 October" total="1,284" unit="requests" :rows="lineRows /* key: 'key' */" />
<EcoChartTooltip inline title="December 2025" :rows="signedRows" />
<EcoChartTooltip inline title="From 1 November 2023" total="$11.60" unit="per unit"
  :rows="[{ label: 'Change', value: '−$0.50 (−4.1%)' }]" note="Held until 1 July 2024" />
<EcoChartTooltip inline title="September 2026" total="—"
  note="Nothing recorded for this month. Figures post after the month closes." />

<!-- In your own chart: inside chart__fig, after the svg -->
<EcoChartTooltip :open="active !== null" :anchor="{ x, y, half }" v-bind="card" @close="active = null" />`;

const inChartReact = `// Every chart opens its own card on hover and focus; Escape closes it.
<EcoBarChart
  labels={year}
  titles={yearTitles}
  series={revenue}
  valueFormat={(v) => "$" + v.toLocaleString("en-US")}
  height={270}
  title="Revenue by product family"
/>`;

const aloneReact = `<EcoChartTooltip inline title="October 2026" total="$74,900" unit="total" rows={[
  { label: "Support", value: "$11,600", slot: 3 },
  { label: "Services", value: "$22,100", slot: 2 },
  { label: "Hardware", value: "$41,200", slot: 1 },
]} />
<EcoChartTooltip inline title="Week of 12 October" total="1,284" unit="requests" rows={lineRows /* key: "key" */} />
<EcoChartTooltip inline title="December 2025" rows={signedRows} />
<EcoChartTooltip inline title="From 1 November 2023" total="$11.60" unit="per unit"
  rows={[{ label: "Change", value: "−$0.50 (−4.1%)" }]} note="Held until 1 July 2024" />
<EcoChartTooltip inline title="September 2026" total="—"
  note="Nothing recorded for this month. Figures post after the month closes." />

// In your own chart: inside chart__fig, after the svg
<EcoChartTooltip open={active !== null} anchor={{ x, y, half }} {...card} onClose={() => setActive(null)} />`;

const rows = [
	{ name: "title", type: "string", description: "The period: “October 2026”, “Version 3”." },
	{ name: "total / unit", type: "string", description: "The headline figure and its unit. Leave out when the rows do not add up; “—” for a gap." },
	{ name: "rows", type: "ChartTooltipRow[]", description: "One per series, in the order the marks sit on screen (top segment first). A row without slot is a plain figure." },
	{ name: "note", type: "string", description: "One line of context: “Held until 1 July 2024”." },
	{ name: "open", type: "boolean", default: "false", description: "Removes hidden." },
	{ name: "anchor", type: "{ x, y, half? }", description: "The mark in px relative to chart__fig: 8px right of it, else left, clamped to the frame." },
	{ name: "inline", type: "boolean", default: "false", description: "Render in flow, for documentation and static cards." },
	{ name: "@close", type: "()", description: "Escape was pressed while the card was open." },
];
</script>

<template>
	<DocPage
		group="Charts"
		title="Chart tooltip"
		summary="A card that opens beside the column or point under the pointer or keyboard focus and lists everything at that position."
		:components="['EcoChartTooltip']"
	>
		<DemoBlock
			title="Open on a column"
			description="Hover or focus any column: the others dim to 45% and the card lists every family, top segment first. It is aria-hidden; the hit area's label says everything. Escape closes it without moving focus."
			:code="inChart" :react="inChartReact"
			column
		>
			<EcoBarChart :labels="year" :titles="yearTitles" :series="revenue" :value-format="usd" :cap-format="usdK" :height="270" title="Revenue by product family" subtitle="Before tax, November 2025 – October 2026" />
		</DemoBlock>
		<DemoBlock
			title="The card on its own"
			description="Keys use the chart's own marks: swatches for bars and areas, line keys for lines. No total when the figures do not add up to one amount."
			:code="alone" :react="aloneReact"
			column
		>
			<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(232px, 100%), 1fr)); gap: 20px 16px; align-items: start">
				<div>
					<p class="caption" style="margin: 0 0 8px">Stacked series, swatch keys and a total</p>
					<EcoChartTooltip inline title="October 2026" total="$74,900" unit="total" :rows="stackRows" />
				</div>
				<div>
					<p class="caption" style="margin: 0 0 8px">Line series, line keys</p>
					<EcoChartTooltip inline title="Week of 12 October" total="1,284" unit="requests" :rows="lineRows" />
				</div>
				<div>
					<p class="caption" style="margin: 0 0 8px">Two signed values, no total</p>
					<EcoChartTooltip inline title="December 2025" :rows="signedRows" />
				</div>
				<div>
					<p class="caption" style="margin: 0 0 8px">One value with its change</p>
					<EcoChartTooltip inline title="From 1 November 2023" total="$11.60" unit="per unit" :rows="[{ label: 'Change', value: '−$0.50 (−4.1%)' }]" note="Held until 1 July 2024" />
				</div>
				<div>
					<p class="caption" style="margin: 0 0 8px">A period with no data</p>
					<EcoChartTooltip inline title="September 2026" total="—" note="Nothing recorded for this month. Figures post after the month closes." />
				</div>
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
