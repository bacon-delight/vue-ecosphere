<script setup lang="ts">
import { ref } from "vue";
import { EcoBarChart } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const months = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];
const titles = ["March", "April", "May", "June", "July", "August", "September", "October"].map((m) => `${m} 2026`);
const closed = [38, 44, 41, 52, 58, 66, 61, 71];
const lastYear = [31, 35, 44, 39, 47, 52, 58, 60];
const outcomes = [
	{ name: "Replied", values: [21, 25, 23, 30, 34, 39, 36, 42] },
	{ name: "Awaiting review", values: [12, 13, 13, 16, 17, 19, 18, 21] },
	{ name: "Blocked", values: [5, 6, 5, 6, 7, 8, 7, 8] },
];
const teams = ["Site reliability", "Platform services", "Security review", "Analytics", "Finance operations", "Customer support"];
const open = [31, 27, 22, 19, 12, 8];

const year = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];
const yearTitles = ["November 2025", "December 2025", "January 2026", "February 2026", ...titles];
const revenue = [
	{ name: "Hardware", values: [31200, 29800, 27400, 30600, 33100, 34800, 32500, 36200, 37900, 35400, 38800, 41200] },
	{ name: "Services", values: [14600, 15200, 13900, 16100, 17400, 16800, 18300, 19100, 18600, 20400, 21300, 22100] },
	{ name: "Support", values: [8200, 8400, 8100, 8900, 9300, 9100, 9800, 10200, 10400, 10600, 11100, 11600] },
];
const usd = (v: number) => `$${v.toLocaleString("en-US")}`;
const usdK = (v: number) => `$${Number((v / 1000).toFixed(1))}k`;

const view = ref<"chart" | "table">("chart");
const rowsNewestFirst = year
	.map((_, i) => ({
		title: yearTitles[i],
		parts: revenue.map((s) => s.values[i]),
		total: revenue.reduce((t, s) => t + s.values[i], 0),
	}))
	.reverse();

const columns = `<EcoBarChart
  :labels="['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']"
  :titles="titles"
  :data="[38, 44, 41, 52, 58, 66, 61, 71]"
  unit="requests closed"
  aria-label="Requests closed by month, March to October 2026"
>
  <template #head>
    <div class="card__head">
      <div>
        <p class="eyebrow">Requests closed</p>
        <div class="stat__value"><span class="stat__n">71</span><span class="stat__delta"><i class="ri-arrow-up-line" aria-hidden="true"></i>16%</span></div>
      </div>
    </div>
  </template>
</EcoBarChart>`;

const ghost = `<EcoBarChart
  form="ghost"
  :labels="months"
  :titles="titles"
  :data="[38, 44, 41, 52, 58, 66, 61, 71]"
  :ghost="[31, 35, 44, 39, 47, 52, 58, 60]"
  name="This year"
  ghost-name="Last year"
  unit="closed"
  title="Closed, against last year"
/>`;

const stacked = `<EcoBarChart
  :labels="months"
  :titles="titles"
  :series="[
    { name: 'Replied', values: [21, 25, 23, 30, 34, 39, 36, 42] },
    { name: 'Awaiting review', values: [12, 13, 13, 16, 17, 19, 18, 21] },
    { name: 'Blocked', values: [5, 6, 5, 6, 7, 8, 7, 8] },
  ]"
  unit="requests"
  title="Requests by outcome"
/>`;

const horizontal = `<EcoBarChart
  form="horizontal"
  :labels="['Site reliability', 'Platform services', 'Security review', 'Analytics', 'Finance operations', 'Customer support']"
  :data="[31, 27, 22, 19, 12, 8]"
  unit="open"
  title="Open requests by team"
/>`;

const emphasis = `<EcoBarChart
  form="emphasis"
  :labels="months"
  :titles="titles"
  :data="[38, 44, 41, 52, 58, 66, 61, 71]"
  :target="60"
  unit="closed"
  aria-label="Requests closed by month, October highlighted, against a target of 60"
/>`;

const interactive = `<EcoBarChart
  :labels="['Nov', 'Dec', 'Jan', …, 'Oct']"
  :titles="['November 2025', …, 'October 2026']"
  :series="revenue"
  :value-format="(v) => '$' + v.toLocaleString('en-US')"
  :cap-format="(v) => '$' + (v / 1000).toFixed(1) + 'k'"
  :height="270"
  title="Revenue by product family"
  subtitle="Before tax, November 2025 – October 2026"
>
  <template #actions>
    <div class="seg seg--tight" role="group" aria-label="Show as">
      <button class="on" type="button" aria-pressed="true">Chart</button>
      <button type="button" aria-pressed="false">Table</button>
    </div>
  </template>
</EcoBarChart>`;

const empty = `<EcoBarChart
  :labels="[]"
  :data="[]"
  title="Revenue by product family"
  subtitle="No data"
  empty-title="No revenue recorded yet"
  empty-text="Columns appear after the first month closes."
/>`;

const columnsReact = `<EcoBarChart
  labels={["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"]}
  titles={titles}
  data={[38, 44, 41, 52, 58, 66, 61, 71]}
  unit="requests closed"
  ariaLabel="Requests closed by month, March to October 2026"
  head={
    <div className="card__head">
      <div>
        <p className="eyebrow">Requests closed</p>
        <div className="stat__value"><span className="stat__n">71</span><span className="stat__delta"><i className="ri-arrow-up-line" aria-hidden="true"></i>16%</span></div>
      </div>
    </div>
  }
/>`;

const ghostReact = `<EcoBarChart
  form="ghost"
  labels={months}
  titles={titles}
  data={[38, 44, 41, 52, 58, 66, 61, 71]}
  ghost={[31, 35, 44, 39, 47, 52, 58, 60]}
  name="This year"
  ghostName="Last year"
  unit="closed"
  title="Closed, against last year"
/>`;

const stackedReact = `<EcoBarChart
  labels={months}
  titles={titles}
  series={[
    { name: "Replied", values: [21, 25, 23, 30, 34, 39, 36, 42] },
    { name: "Awaiting review", values: [12, 13, 13, 16, 17, 19, 18, 21] },
    { name: "Blocked", values: [5, 6, 5, 6, 7, 8, 7, 8] },
  ]}
  unit="requests"
  title="Requests by outcome"
/>`;

const horizontalReact = `<EcoBarChart
  form="horizontal"
  labels={["Site reliability", "Platform services", "Security review", "Analytics", "Finance operations", "Customer support"]}
  data={[31, 27, 22, 19, 12, 8]}
  unit="open"
  title="Open requests by team"
/>`;

const emphasisReact = `<EcoBarChart
  form="emphasis"
  labels={months}
  titles={titles}
  data={[38, 44, 41, 52, 58, 66, 61, 71]}
  target={60}
  unit="closed"
  ariaLabel="Requests closed by month, October highlighted, against a target of 60"
/>`;

const interactiveReact = `const [view, setView] = useState<"chart" | "table">("chart");

<EcoBarChart
  labels={["Nov", "Dec", "Jan", …, "Oct"]}
  titles={["November 2025", …, "October 2026"]}
  series={revenue}
  valueFormat={(v) => "$" + v.toLocaleString("en-US")}
  capFormat={(v) => "$" + (v / 1000).toFixed(1) + "k"}
  height={270}
  title="Revenue by product family"
  subtitle="Before tax, November 2025 – October 2026"
  actions={
    <div className="seg seg--tight" role="group" aria-label="Show as">
      <button className="on" type="button" aria-pressed="true">Chart</button>
      <button type="button" aria-pressed="false" onClick={() => setView("table")}>Table</button>
    </div>
  }
/>`;

const emptyReact = `<EcoBarChart
  labels={[]}
  data={[]}
  title="Revenue by product family"
  subtitle="No data"
  emptyTitle="No revenue recorded yet"
  emptyText="Columns appear after the first month closes."
/>`;

const longNames = `<EcoBarChart
  form="horizontal"
  :labels="['Bachelor of Commerce, second year', 'Master of Business Administration', 'Class 8-B']"
  :data="[31, 27, 22]"
  unit="students"
  title="Students by programme"
/>`;
const longNamesReact = `// Not in react-ecosphere yet.`;

/** A new key mounts the chart again, so it draws again. */
const drawRun = ref(0);
const drawsIn = `<EcoBarChart :labels="months" :data="closed" draw-in />`;
const drawsInReact = `// Not in react-ecosphere yet.`;

const rows = [
	{ name: "labels", type: "string[]", description: "Period or category labels on the axis." },
	{ name: "data", type: "(number | null)[]", description: "One series. Bars always grow from zero; null is a gap, never a zero." },
	{ name: "series", type: "ChartSeries[]", description: "Stacked series, bottom segment first (largest at the bottom), in s1, s2, s3." },
	{ name: "form", type: '"columns" | "ghost" | "stacked" | "horizontal" | "emphasis"', default: '"columns"', description: "Each form answers a different question. Defaults to stacked when series is given." },
	{ name: "ghost", type: "(number | null)[]", description: "Last period's values: a ghost line 6 units wider than the bar on each side." },
	{ name: "name / ghostName", type: "string", default: '"This year" / "Last year"', description: "Legend names for the ghost form." },
	{ name: "current", type: "number | string", default: "latest", description: "Highlighted label (xl on) and, in the emphasis form, the one bar in accent." },
	{ name: "target / targetLabel", type: "number / string", description: "A target hairline with its label; the tooltip gives the distance from it." },
	{ name: "titles", type: "string[]", description: "Long period names for the tooltip and hit labels (“October 2026”)." },
	{ name: "unit", type: "string", description: "Words after a figure: “requests closed”." },
	{ name: "valueFormat / capFormat / tickFormat", type: "(v: number) => string", description: "Full figures; cap labels and legend values; y ticks." },
	{ name: "axis", type: "boolean", default: "ghost, or stacked past 8", description: "A y-axis with nice ticks (1, 2, 2.5 or 5 × 10ⁿ, about four steps). Caps or axis, never both." },
	{ name: "nameWidth", type: "number", default: "132", description: "Space for the names in the horizontal form. A longer name ends in “…” and is whole in the tooltip." },
	{ name: "height / width", type: "number", default: "234 / measured", description: "viewBox height; the width follows the frame (ResizeObserver) unless fixed." },
	{
		name: "title / subtitle / caption",
		type: "string",
		description: "chart__head and a closing chart__sub. Slots head, actions and footer override them.",
		react: { description: "chart__head and a closing chart__sub. The head, actions and footer props (ReactNode) override them." },
	},
	{ name: "ariaLabel", type: "string", description: "Label of the svg group. Each band's hit area has its own complete label." },
	{ name: "emptyTitle / emptyText", type: "string", description: "chart__empty at the chart's height when there is no data." },
	{ name: "tooltip / pointLabel", type: "(i: number) => …", description: "Override the ChartTooltip card or the hit label for a band." },
	{ name: "@active-change", type: "(i: number | null)", description: "The band under the pointer or focus." },
	{ name: "drawIn", type: "boolean", default: "false", description: "Draw in once, when the chart first appears. Never under reduced motion.", react: false as const },
];
</script>

<template>
	<DocPage
		group="Charts"
		title="Bar chart"
		summary="Magnitude compared across periods or categories: flat columns from zero, a small radius at the data end only, a light baseline."
		:components="['EcoBarChart']"
	>
		<DemoBlock
			title="Columns"
			description="Every cap carries its value, so the chart needs no y-axis and no gridlines. Hover or focus a column for the change on the month before."
			:code="columns" :react="columnsReact"
			column
		>
			<EcoBarChart
				:labels="months"
				:titles="titles"
				:data="closed"
				unit="requests closed"
				aria-label="Requests closed by month, March to October 2026"
			>
				<template #head>
					<div class="card__head">
						<div>
							<p class="eyebrow">Requests closed</p>
							<div class="stat__value">
								<span class="stat__n">71</span><span class="stat__delta"><i class="ri-arrow-up-line" aria-hidden="true"></i>16%</span>
							</div>
						</div>
					</div>
				</template>
			</EcoBarChart>
		</DemoBlock>

		<DemoBlock
			title="Against last period"
			description="The dark line across each column is last year’s figure. The dashed gridlines carry the scale, so the caps stay unlabelled."
			:code="ghost" :react="ghostReact"
			column
		>
			<EcoBarChart form="ghost" :labels="months" :titles="titles" :data="closed" :ghost="lastYear" unit="closed" title="Closed, against last year" />
		</DemoBlock>

		<DemoBlock
			title="Stacked"
			description="Parts of a whole over a few periods, separated by a 2px gap; only the top segment is rounded. The total on each cap, the latest parts in the legend."
			:code="stacked" :react="stackedReact"
			column
		>
			<EcoBarChart :labels="months" :titles="titles" :series="outcomes" unit="requests" title="Requests by outcome" />
		</DemoBlock>

		<DemoBlock title="Horizontal" description="The form for long category names: nothing is rotated." :code="horizontal" :react="horizontalReact" column>
			<div style="width: 600px; max-width: 100%">
				<EcoBarChart form="horizontal" :labels="teams" :data="open" unit="open" title="Open requests by team" />
			</div>
		</DemoBlock>

		<DemoBlock title="Long names" description="A name longer than nameWidth is cut to its room. Hover or focus the row to read it whole." :code="longNames" :react="longNamesReact" column>
			<div style="width: 320px; max-width: 100%">
				<EcoBarChart
					form="horizontal"
					:labels="['Bachelor of Commerce, second year', 'Master of Business Administration', 'Class 8-B']"
					:data="[31, 27, 22]"
					unit="students"
					title="Students by programme"
				/>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Emphasis and a target"
			description="October in accent, the other months in s-rest, and the target as a hairline. Only the month the chart is about carries its value."
			:code="emphasis" :react="emphasisReact"
			column
		>
			<EcoBarChart
				form="emphasis"
				:labels="months"
				:titles="titles"
				:data="closed"
				:target="60"
				unit="closed"
				aria-label="Requests closed by month, October highlighted, against a target of 60"
			/>
		</DemoBlock>

		<DemoBlock
			title="Stacked over time, interactive"
			description="A year of periods keeps a y-axis and prints only the latest total. Focus a column: the others dim and the ChartTooltip lists every family, top segment first. Chart | Table shows the same figures as rows."
			:code="interactive" :react="interactiveReact"
			column
		>
			<EcoBarChart
				v-show="view === 'chart'"
				:labels="year"
				:titles="yearTitles"
				:series="revenue"
				:value-format="usd"
				:cap-format="usdK"
				:height="270"
				title="Revenue by product family"
				subtitle="Before tax, November 2025 – October 2026"
			>
				<template #actions>
					<div class="seg seg--tight" role="group" aria-label="Show as">
						<button class="on" type="button" aria-pressed="true">Chart</button>
						<button type="button" aria-pressed="false" @click="view = 'table'">Table</button>
					</div>
				</template>
			</EcoBarChart>
			<div v-if="view === 'table'" class="chart">
				<div class="chart__head">
					<div>
						<h3 class="chart__t">Revenue by product family</h3>
						<p class="chart__sub">Before tax, November 2025 – October 2026</p>
					</div>
					<div class="seg seg--tight" role="group" aria-label="Show as">
						<button type="button" aria-pressed="false" @click="view = 'chart'">Chart</button>
						<button class="on" type="button" aria-pressed="true">Table</button>
					</div>
				</div>
				<div class="tablewrap">
					<table class="table table--compact">
						<caption class="sr">Revenue by product family by month</caption>
						<thead>
							<tr>
								<th scope="col">Month</th>
								<th v-for="s in revenue" :key="s.name" scope="col" class="col-num">{{ s.name }}</th>
								<th scope="col" class="col-num">Total</th>
							</tr>
						</thead>
						<tbody>
							<tr v-for="r in rowsNewestFirst" :key="r.title">
								<th scope="row">{{ r.title }}</th>
								<td v-for="(p, j) in r.parts" :key="j" class="col-num">{{ usd(p) }}</td>
								<td class="col-num">{{ usd(r.total) }}</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		</DemoBlock>

		<DemoBlock title="Narrow and empty" description="At 360px the bands narrow, bars keep 60% of them and labels thin to every other month. With no data the figure is replaced at the chart's height." :code="empty" :react="emptyReact">
			<div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start; width: 100%">
				<div style="width: 360px; max-width: 100%">
					<EcoBarChart
						:labels="year"
						:titles="yearTitles"
						:series="revenue"
						:value-format="usd"
						:cap-format="usdK"
						:height="226"
						title="Revenue by product family"
						subtitle="At 360px: every other month labelled"
					/>
				</div>
				<div style="flex: 1 1 320px; min-width: 0">
					<EcoBarChart
						:labels="[]"
						:data="[]"
						title="Revenue by product family"
						subtitle="No data"
						empty-title="No revenue recorded yet"
						empty-text="Columns appear after the first month closes."
					/>
				</div>
			</div>
		</DemoBlock>

		<DemoBlock title="Draws in" description="With draw-in the bars rise from the baseline once, then their figures appear." :code="drawsIn" :react="drawsInReact" column>
			<EcoBarChart :key="drawRun" :labels="months" :titles="titles" :data="closed" unit="closed" title="Requests closed" draw-in />
			<button class="btn btn--secondary btn--sm" style="align-self: flex-start" type="button" @click="drawRun++">Draw again</button>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
