<script setup lang="ts">
import { EcoFindings } from "vue-ecosphere";
import type { EcoFinding } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const regional: EcoFinding[] = [
	{ tone: "danger", text: "**West** sales fell **18%** from April, the largest drop of any region.", link: { label: "See 42 orders", href: "#west-orders" } },
	{ tone: "warning", text: "**6 orders** have no region recorded and are left out of these totals.", link: { label: "See 6 orders", href: "#unassigned" } },
	{ tone: "success", text: "Every region met its monthly target in March and April." },
	{ text: "**North** brings in 43.6% of revenue, about the same share as last quarter." },
];
const stock: EcoFinding[] = [
	{ tone: "danger", text: "**3 products** are out of stock with open orders.", link: { label: "See 3 rows", href: "#oos" } },
	{ tone: "warning", text: "**14 products** are below their reorder point." },
	{ tone: "success", text: "Counts match the last stocktake in all six warehouses." },
];
const prices: EcoFinding[] = [
	{ tone: "warning", text: "**4 prices** rise by more than 15%.", link: { label: "See 4 rows", href: "#large-rises" } },
	{ text: "Most rises are between 2% and 6%." },
];
const bars = [
	{ n: "North", h: "14 stores", v: "$2.10M", pct: "43.6%", w: "100%" },
	{ n: "South", h: "11 stores", v: "$1.31M", pct: "27.2%", w: "62.4%" },
	{ n: "East", h: "9 stores", v: "$0.86M", pct: "17.8%", w: "41%" },
	{ n: "West", h: "8 stores", v: "$0.55M", pct: "11.4%", w: "26.2%" },
];

const code = `<EcoFindings :items="[
  { tone: 'danger', text: '**West** sales fell **18%** from April, the largest drop of any region.',
    link: { label: 'See 42 orders', href: '#west-orders' } },
  { tone: 'warning', text: '**6 orders** have no region recorded and are left out of these totals.',
    link: { label: 'See 6 orders', href: '#unassigned' } },
  { tone: 'success', text: 'Every region met its monthly target in March and April.' },
  { text: '**North** brings in 43.6% of revenue, about the same share as last quarter.' },
]" />`;
const codeReact = `<EcoFindings
  items={[
    { tone: "danger", text: "**West** sales fell **18%** from April, the largest drop of any region.",
      link: { label: "See 42 orders", href: "#west-orders" } },
    { tone: "warning", text: "**6 orders** have no region recorded and are left out of these totals.",
      link: { label: "See 6 orders", href: "#unassigned" } },
    { tone: "success", text: "Every region met its monthly target in March and April." },
    { text: "**North** brings in 43.6% of revenue, about the same share as last quarter." },
  ]}
/>`;
const compactCode = `<EcoFindings compact label="Stock check findings" :items="stock" />`;
const compactCodeReact = `<EcoFindings compact label="Stock check findings" items={stock} />`;

const props = [
	{ name: "items", type: "EcoFinding[]", description: "{ tone?, text, link? }. Wrap the figure that matters in **…** to set it in bold. Problems first; five or fewer." },
	{ name: "tone", type: '"danger" | "warning" | "success" | "neutral"', default: '"neutral"', description: "Each tone has its own icon and sr word (Problem, Check, Good, Note), never colour alone." },
	{ name: "link", type: "{ label, href }", description: "Opens the rows the finding is about. Gets aria-describedby pointing at its statement." },
	{ name: "label", type: "string", default: '"Findings"', description: "aria-label of the list. Without it, a passed aria-labelledby names the list instead." },
	{ name: "compact", type: "boolean", default: "false", description: "Bare 16px icons and 13px statements, inside a card or under a KPI figure." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Findings"
		summary="A short list of observations beside a chart or a summary figure: a toned icon, one plain statement and an optional link to the rows behind it."
		:components="['EcoFindings']"
	>
		<DemoBlock title="Beside a chart" description="The four tones, two with a link to their rows. Below about 900px, stack the chart and the findings." :code="code" :react="codeReact" column>
			<section class="card" aria-label="Regional sales, May">
				<div class="card__head"><div><h3 class="card-title">Regional sales, May</h3><p class="caption" style="margin-top: 4px">Calculated from 55,790 orders</p></div></div>
				<div class="card__body" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); gap: 24px; align-items: start">
					<div class="barlist">
						<ol class="barlist__list">
							<li v-for="b in bars" :key="b.n" class="barlist__row">
								<span class="barlist__b"><span class="barlist__n">{{ b.n }}</span><span class="barlist__h">{{ b.h }}</span></span><span class="barlist__v">{{ b.v }}</span><span class="barlist__pct">{{ b.pct }}</span><span class="bar" aria-hidden="true"><span :style="{ width: b.w }"></span></span>
							</li>
						</ol>
					</div>
					<EcoFindings :items="regional" />
				</div>
			</section>
		</DemoBlock>

		<DemoBlock title="Compact, inside a card" :code="compactCode" :react="compactCodeReact" column>
			<section class="card" aria-label="Stock checks" style="max-width: 480px">
				<div class="card__head"><h3 class="card-title">Stock checks</h3><span class="caption">Updated 12 Nov 2026</span></div>
				<div class="card__body"><EcoFindings compact label="Stock check findings" :items="stock" /></div>
			</section>
		</DemoBlock>

		<DemoBlock title="Compact, under a summary figure" column>
			<section class="card kpi" aria-label="Unit price changes, January" style="max-width: 320px">
				<div class="kpi__top"><h3 class="kpi__l">Unit price changes, January</h3><i class="kpi__ico ri-price-tag-3-line" aria-hidden="true"></i></div>
				<p class="kpi__v">128</p>
				<p class="kpi__h">Products with a new price from 1 Jan 2027</p>
				<EcoFindings compact label="Price change findings" :items="prices" style="margin-top: 6px" />
			</section>
		</DemoBlock>

		<PropsTable :rows="props" />
	</DocPage>
</template>
