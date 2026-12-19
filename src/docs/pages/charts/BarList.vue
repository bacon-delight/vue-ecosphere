<script setup lang="ts">
import { ref } from "vue";
import { EcoBarList } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const lines = [
	{ name: "Kitchenware", detail: "412 products · 18,240 orders", value: 1.84, display: "$1.84M", share: "38.2%" },
	{ name: "Outdoor furniture", detail: "96 products · 4,310 orders", value: 1.12, display: "$1.12M", share: "23.2%" },
	{ name: "Lighting", detail: "188 products · 9,870 orders", value: 0.74, display: "$0.74M", share: "15.4%" },
	{ name: "Textiles", detail: "240 products · 11,020 orders", value: 0.52, display: "$0.52M", share: "10.8%" },
	{ name: "Garden tools", detail: "131 products · 5,460 orders", value: 0.31, display: "$0.31M", share: "6.4%" },
	{ name: "Tableware", detail: "88 products · 3,150 orders", value: 0.14, display: "$0.14M", share: "2.9%" },
	{ name: "Storage", detail: "64 products · 2,410 orders", value: 0.08, display: "$0.08M", share: "1.7%" },
	{ name: "Cleaning", detail: "52 products · 2,980 orders", value: 0.05, display: "$0.05M", share: "1.0%" },
	{ name: "Gift cards", detail: "6 products · 1,120 orders", value: 0.02, display: "$0.02M", share: "0.4%" },
];
const regions = [
	{ name: "North", href: "#north", detail: "14 stores · 21,960 orders", value: 2.1, display: "$2.10M", share: "43.6%" },
	{ name: "South", href: "#south", detail: "11 stores · 15,180 orders", value: 1.31, display: "$1.31M", share: "27.2%" },
	{ name: "East", href: "#east", detail: "9 stores · 10,940 orders", value: 0.86, display: "$0.86M", share: "17.8%" },
	{ name: "West", href: "#west", detail: "8 stores · 7,710 orders", value: 0.55, display: "$0.55M", share: "11.4%" },
];
const ups = [
	{ name: "Desk lamps", href: "#lamps", detail: "$408K to $590K", value: 182, display: "+$182K" },
	{ name: "Outdoor rugs", href: "#rugs", detail: "$224K to $320K", value: 96, display: "+$96K" },
	{ name: "Planters", href: "#planters", detail: "$131K to $172K", value: 41, display: "+$41K" },
];
const downs = [{ name: "Pour-over kettles", href: "#kettles", detail: "$634K to $510K", value: -124, display: "−$124K" }];
const chartPages = [
	{ name: "Bar chart", to: "/docs/charts/bar-chart", detail: "Amounts across categories", value: 2410 },
	{ name: "Line chart", to: "/docs/charts/line-chart", detail: "A trend over time", value: 1870 },
	{ name: "Donut chart", to: "/docs/charts/donut-chart", detail: "Parts of one whole", value: 960 },
	{ name: "Heatmap", to: "/docs/charts/heatmap", detail: "One amount across two categories", value: 540 },
];
const expanded = ref(false);

const top = `<section class="card" aria-labelledby="plT">
  <div class="card__head"><div>
    <h3 class="card-title" id="plT">Revenue by product line, May</h3>
    <p class="caption">Before tax. Shares are of all revenue in the month.</p>
  </div></div>
  <div class="card__body">
    <EcoBarList v-model:expanded="expanded" :items="lines" :limit="5" noun="product lines" />
  </div>
</section>`;

const links = `<EcoBarList :items="[
  { name: 'North', href: '#north', detail: '14 stores · 21,960 orders', value: 2.1, display: '$2.10M', share: '43.6%' },
  …
]" />`;

const routed = `<EcoBarList :items="[
  { name: 'Bar chart', to: '/docs/charts/bar-chart', detail: 'Amounts across categories', value: 2410 },
  { name: 'Line chart', to: { path: '/docs/charts/line-chart' }, detail: 'A trend over time', value: 1870 },
  …
]" />`;

const groups = `<EcoBarList title="Increases" :items="ups" :show-share="false" :scale-max="182" />
<EcoBarList title="Decreases" :items="downs" :show-share="false" :scale-max="182" />`;

const empty = `<section class="card" aria-labelledby="chT">
  <div class="card__head"><div><h3 class="card-title" id="chT">Revenue by sales channel, May</h3></div></div>
  <div class="card__body">
    <EcoBarList :items="[]" empty-text="No sales recorded for this store in May." />
  </div>
</section>`;

const topReact = `const [expanded, setExpanded] = useState(false);

<section className="card" aria-labelledby="plT">
  <div className="card__head"><div>
    <h3 className="card-title" id="plT">Revenue by product line, May</h3>
    <p className="caption">Before tax. Shares are of all revenue in the month.</p>
  </div></div>
  <div className="card__body">
    <EcoBarList expanded={expanded} onExpandedChange={setExpanded} items={lines} limit={5} noun="product lines" />
  </div>
</section>`;

const linksReact = `<EcoBarList items={[
  { name: "North", href: "#north", detail: "14 stores · 21,960 orders", value: 2.1, display: "$2.10M", share: "43.6%" },
  …
]} />`;

const routedReact = `import { Link } from "react-router";

<EcoBarList as={Link} items={[
  { name: "Bar chart", to: "/docs/charts/bar-chart", detail: "Amounts across categories", value: 2410 },
  { name: "Line chart", to: { pathname: "/docs/charts/line-chart" }, detail: "A trend over time", value: 1870 },
  …
]} />`;

const groupsReact = `<EcoBarList title="Increases" items={ups} showShare={false} scaleMax={182} />
<EcoBarList title="Decreases" items={downs} showShare={false} scaleMax={182} />`;

const emptyReact = `<section className="card" aria-labelledby="chT">
  <div className="card__head"><div><h3 className="card-title" id="chT">Revenue by sales channel, May</h3></div></div>
  <div className="card__body">
    <EcoBarList items={[]} emptyText="No sales recorded for this store in May." />
  </div>
</section>`;

const rows = [
	{ name: "items", type: "BarListItem[]", description: "Rows in rank order: name, detail, value, display, share, href, to." },
	{
		name: "item.href / item.to",
		type: "string / string | RouteLocationRaw",
		description: "Make the name a link. `to` renders through vue-router's RouterLink when the app has it installed (client-side navigation, aria-current on the current page) and takes precedence over href; without the router a string to is a plain link.",
		react: {
			name: "item.href / item.to, as",
			type: "string / string | object, ElementType",
			description: "Make the name a link. as is your router's link component (react-router's Link); a row with to renders through it. Without as, href or a string to is a plain link.",
		},
	},
	{ name: "title", type: "string", description: "Group title (h4.barlist__t) for two related rankings." },
	{ name: "limit", type: "number", description: "Show the top N and a “Show all” disclosure button." },
	{
		name: "v-model:expanded",
		type: "boolean",
		default: "false",
		description: "Whether every row is shown.",
		react: { description: "Whether every row is shown. Leave both out, or pass defaultExpanded, and the list keeps its own state." },
	},
	{ name: "noun", type: "string", default: '"items"', description: "Footer caption: “Top 5 of 9 product lines”." },
	{ name: "total", type: "number", description: "The whole the computed shares are of, including rows not shown." },
	{ name: "showShare", type: "boolean", default: "true", description: "Leave the share out where it means nothing, as with changes." },
	{ name: "scaleMax", type: "number", description: "Scale bars to one value across groups (the largest absolute change)." },
	{ name: "valueFormat", type: "(v: number) => string", description: "Formats a value when the item has no display text." },
	{ name: "emptyText", type: "string", description: "barlist__empty: what is missing and for when." },
];
</script>

<template>
	<DocPage
		group="Charts"
		title="Bar list"
		summary="A ranked list of named values: a two-line label, the value, its share of the total and a bar scaled to the largest item."
		:components="['EcoBarList']"
	>
		<DemoBlock title="Top 5 of 9, with share and Show all" description="The order is the ranking, so it is a real ol. The share column is of the whole month, including the rows not shown." :code="top" :react="topReact">
			<section class="card" aria-labelledby="doc-plT" style="width: 420px; max-width: 100%">
				<div class="card__head">
					<div>
						<h3 id="doc-plT" class="card-title">Revenue by product line, May</h3>
						<p class="caption" style="margin-top: 4px">Before tax. Shares are of all revenue in the month.</p>
					</div>
				</div>
				<div class="card__body">
					<EcoBarList v-model:expanded="expanded" :items="lines" :limit="5" noun="product lines" />
				</div>
			</section>
		</DemoBlock>
		<DemoBlock title="Each row a link" description="Link the name only, not the value or the bar." :code="links" :react="linksReact">
			<section class="card" aria-labelledby="doc-rgT" style="width: 420px; max-width: 100%">
				<div class="card__head">
					<div>
						<h3 id="doc-rgT" class="card-title">Sales by region, May</h3>
						<p class="caption" style="margin-top: 4px">Open a region to see its stores.</p>
					</div>
				</div>
				<div class="card__body"><EcoBarList :items="regions" /></div>
			</section>
		</DemoBlock>
		<DemoBlock title="Each row a route" description="Give each item a to route. With vue-router installed, its name is an anchor with the resolved href that navigates without a page load. These rows open the chart pages." :code="routed" :react="routedReact">
			<section class="card" aria-labelledby="doc-cpT" style="width: 420px; max-width: 100%">
				<div class="card__head">
					<div>
						<h3 id="doc-cpT" class="card-title">Most-read chart pages, May</h3>
						<p class="caption" style="margin-top: 4px">Open a page to see its demos.</p>
					</div>
				</div>
				<div class="card__body"><EcoBarList :items="chartPages" /></div>
			</section>
		</DemoBlock>
		<DemoBlock title="Two groups with a signed change, no share" description="Sign every value with a true minus and scale both groups to the largest absolute change." :code="groups" :react="groupsReact">
			<section class="card" aria-labelledby="doc-mvT" style="width: 420px; max-width: 100%">
				<div class="card__head">
					<div>
						<h3 id="doc-mvT" class="card-title">Largest changes from April</h3>
						<p class="caption" style="margin-top: 4px">A change is a signal to review, not an error.</p>
					</div>
				</div>
				<div class="card__body">
					<EcoBarList title="Increases" :items="ups" :show-share="false" :scale-max="182" />
					<EcoBarList title="Decreases" :items="downs" :show-share="false" :scale-max="182" />
				</div>
			</section>
		</DemoBlock>
		<DemoBlock title="Empty" description="Say what is missing and for when." :code="empty" :react="emptyReact">
			<section class="card" aria-labelledby="doc-chT" style="width: 420px; max-width: 100%">
				<div class="card__head">
					<div><h3 id="doc-chT" class="card-title">Revenue by sales channel, May</h3></div>
				</div>
				<div class="card__body"><EcoBarList :items="[]" empty-text="No sales recorded for this store in May." /></div>
			</section>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
