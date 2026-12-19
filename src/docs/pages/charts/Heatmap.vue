<script setup lang="ts">
import { EcoHeatmap } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const hours = Array.from({ length: 24 }, (_, h) => String(h));
/* A working day's requests by hour, scaled per weekday: busy 9 to 6, a little on Saturday morning, quiet at night. */
const byHour = [0, 0, 0, 0, 0, 0, 2, 9, 36, 84, 114, 122, 96, 104, 120, 110, 76, 42, 24, 16, 10, 6, 2, 1];
const byDay = [1, 0.96, 1.04, 0.92, 0.84, 0.24, 0.04];
const requests = byDay.map((d) => byHour.map((v) => Math.round(v * d)));
const requestsText = (v: number) => (v === 1 ? "1 request" : `${v.toLocaleString("en-US")} requests`);

const regions = ["North", "South", "East", "West"];
const months = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];
const returns = [
	[0, 2, 0, 1, 0, 0, 3, 1],
	[1, 0, 0, 0, 14, 2, 0, 0],
	[0, 0, 1, 0, 0, 0, 0, 2],
	[0, 3, 0, 0, 1, 0, 0, 0],
];

const week = `<script setup lang="ts">
const hours = Array.from({ length: 24 }, (_, h) => String(h));
const requests: number[][] = [/* 7 rows of 24 hourly counts, Monday first */];
const requestsText = (v: number) => (v === 1 ? "1 request" : \`\${v.toLocaleString()} requests\`);
<` + `/script>

<section class="card" aria-labelledby="actT">
  <div class="card__head"><div>
    <h3 class="card-title" id="actT">Requests by hour</h3>
    <p class="caption">Last 4 weeks, in your time zone (Asia/Kolkata).</p>
  </div></div>
  <div class="card__body">
    <EcoHeatmap
      :rows="['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']"
      :columns="hours"
      :values="requests"
      aria-label="Requests by weekday and hour"
      :format="requestsText"
    />
  </div>
</section>`;

const weekReact = `const hours = Array.from({ length: 24 }, (_, h) => String(h));
const requests: number[][] = [/* 7 rows of 24 hourly counts, Monday first */];
const requestsText = (v: number) => (v === 1 ? "1 request" : \`\${v.toLocaleString()} requests\`);

<section className="card" aria-labelledby="actT">
  <div className="card__head"><div>
    <h3 className="card-title" id="actT">Requests by hour</h3>
    <p className="caption">Last 4 weeks, in your time zone (Asia/Kolkata).</p>
  </div></div>
  <div className="card__body">
    <EcoHeatmap
      rows={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
      columns={hours}
      values={requests}
      ariaLabel="Requests by weekday and hour"
      format={requestsText}
    />
  </div>
</section>`;

const sparse = `<EcoHeatmap
  :rows="['North', 'South', 'East', 'West']"
  :columns="['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']"
  :values="[
    [0, 2, 0, 1, 0, 0, 3, 1],
    [1, 0, 0, 0, 14, 2, 0, 0],
    [0, 0, 1, 0, 0, 0, 0, 2],
    [0, 3, 0, 0, 1, 0, 0, 0],
  ]"
  aria-label="Returns by region and month"
/>`;

const sparseReact = `<EcoHeatmap
  rows={["North", "South", "East", "West"]}
  columns={["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"]}
  values={[
    [0, 2, 0, 1, 0, 0, 3, 1],
    [1, 0, 0, 0, 14, 2, 0, 0],
    [0, 0, 1, 0, 0, 0, 0, 2],
    [0, 3, 0, 0, 1, 0, 0, 0],
  ]}
  ariaLabel="Returns by region and month"
/>`;

const rows = [
	{ name: "rows", type: "string[]", description: "Row labels, top to bottom: “Mon”…“Sun”." },
	{ name: "columns", type: "string[]", description: "Column labels, left to right: “0”…“23”." },
	{
		name: "values",
		type: "number[][]",
		description:
			"One row of values per row label, one value per column. Zero takes the empty step. A row that is short of columns warns in the console and its missing cells are blank (dashed), never zero.",
	},
	{ name: "ariaLabel", type: "string", default: '"Heatmap"', description: "Accessible name of the grid: “Requests by weekday and hour”." },
	{
		name: "format",
		type: "(v: number) => string",
		description: "Formats a value for the tooltip and each cell's name, “Fri 14: 3 requests”. Default: grouped, “18,240”.",
	},
];
</script>

<template>
	<DocPage
		group="Charts"
		title="Heatmap"
		summary="One amount across two categories, such as requests by weekday and hour: a grid of cells shaded on the chart ramp, with the row and column headers."
		:components="['EcoHeatmap']"
	>
		<DemoBlock
			title="Requests by weekday and hour"
			description="Seven rows, Monday first, by 24 hours in the reader's time zone. Tab into the grid, then the arrow keys move between cells, Home and End go to the ends of a row, and Ctrl+Home and Ctrl+End to the first and last cell. The cell under the pointer or focus shows its figure; every cell is named “Fri 14: 120 requests”."
			:code="week"
			:react="weekReact"
		>
			<section class="card" aria-labelledby="doc-actT" style="width: 760px; max-width: 100%">
				<div class="card__head">
					<div>
						<h3 id="doc-actT" class="card-title">Requests by hour</h3>
						<p class="caption" style="margin-top: 4px">Last 4 weeks, in your time zone (Asia/Kolkata).</p>
					</div>
				</div>
				<div class="card__body">
					<EcoHeatmap :rows="days" :columns="hours" :values="requests" aria-label="Requests by weekday and hour" :format="requestsText" />
				</div>
			</section>
		</DemoBlock>
		<DemoBlock
			title="Sparse values: zero is its own step"
			description="Zero takes the empty step. The four other steps are the quartiles of the distinct values above zero, each counted once however many cells hold it, so neither one busy cell nor a run of equal low counts washes out the rest: here 1, 2, 3 and 14 each take a step of their own, and the largest value always takes the strongest."
			:code="sparse"
			:react="sparseReact"
		>
			<div style="width: 420px; max-width: 100%">
				<EcoHeatmap :rows="regions" :columns="months" :values="returns" aria-label="Returns by region and month" />
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
