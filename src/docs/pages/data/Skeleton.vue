<script setup lang="ts">
import { EcoSkeleton } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const rowsCode = `<EcoSkeleton shape="row" :count="3" />`;
const rowsCodeReact = `<EcoSkeleton shape="row" count={3} />`;
const barsCode = `<div style="display:flex;flex-direction:column;gap:10px">
  <EcoSkeleton width="120px" height="11px" />
  <EcoSkeleton width="72px" height="32px" />
  <EcoSkeleton shape="lines" :count="2" />
</div>`;
const barsCodeReact = `<div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
  <EcoSkeleton width="120px" height="11px" />
  <EcoSkeleton width="72px" height="32px" />
  <EcoSkeleton shape="lines" count={2} />
</div>`;
const regionCode = `<div aria-busy="true">
  <EcoSkeleton shape="row" :count="3" heading label="Loading invoices…" />
</div>`;
const regionCodeReact = `<div aria-busy="true">
  <EcoSkeleton shape="row" count={3} heading label="Loading invoices…" />
</div>`;
const inlineCode = `<div class="card__body" aria-busy="true">
  <EcoSkeleton layout="inline" label="Loading charges for this invoice…" height="32px" :count="3" />
</div>`;
const inlineCodeReact = `<div className="card__body" aria-busy="true">
  <EcoSkeleton layout="inline" label="Loading charges for this invoice…" height="32px" count={3} />
</div>`;
const lineCode = `<EcoSkeleton layout="line" label="Loading cost centres…" />`;
const lineCodeReact = `<EcoSkeleton layout="line" label="Loading cost centres…" />`;

const rows = [
	{ name: "shape", type: '"bar" | "circle" | "row" | "lines"', default: '"bar"', description: "Rows for a list, bars for a table, lines for text." },
	{ name: "count", type: "number", default: "1", description: "How many rows, lines or bars." },
	{ name: "width / height", type: "string", description: "CSS size of a bar or circle." },
	{ name: "onfill", type: "boolean", default: "false", description: "For a skeleton on a filled ground (skel--onfill)." },
	{ name: "label", type: "string", description: "What is loading. Makes it the loading region: role=\"status\", named with these words." },
	{ name: "layout", type: '"block" | "inline" | "line"', default: '"block"', description: "Whole region (hidden status text), inside a card or section (visible body-sm line), or one form field." },
	{ name: "heading", type: "boolean", default: "false", description: "In a block, lead with a 24px heading bar about 35% wide." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Skeleton"
		summary="Loading placeholders that mirror the real layout, and the loading region that holds them."
		:components="['EcoSkeleton']"
	>
		<DemoBlock title="Rows" description="Shape the skeleton like the content it stands in for: rows for a list." :code="rowsCode" :react="rowsCodeReact" column>
			<div>
				<EcoSkeleton shape="row" :count="3" />
			</div>
		</DemoBlock>

		<DemoBlock title="Bars" description="Bars for figures and text." :code="barsCode" :react="barsCodeReact" column>
			<div style="display: flex; flex-direction: column; gap: 10px">
				<EcoSkeleton width="120px" height="11px" />
				<EcoSkeleton width="72px" height="32px" />
				<EcoSkeleton shape="lines" :count="2" />
			</div>
		</DemoBlock>

		<DemoBlock
			title="Loading a view"
			description="One role=&quot;status&quot; per loading region, named with what is loading. Set aria-busy on the region being replaced, and show exactly one of loading, error, empty or content at a time."
			:code="regionCode"
			:react="regionCodeReact"
			column
		>
			<div aria-busy="true">
				<EcoSkeleton shape="row" :count="3" heading label="Loading invoices…" />
			</div>
		</DemoBlock>

		<DemoBlock
			title="Inside a card"
			description="loading--inline drops the padding and starts with a visible line saying what is loading, so no hidden status text is needed."
			:code="inlineCode"
			:react="inlineCodeReact"
			canvas
		>
			<section class="card" style="width: 100%">
				<div class="card__head"><h3 class="card-title">Charges on this invoice</h3></div>
				<div class="card__body" aria-busy="true">
					<EcoSkeleton layout="inline" label="Loading charges for this invoice…" height="32px" :count="3" />
				</div>
			</section>
		</DemoBlock>

		<DemoBlock title="One line, in a form" description="40px high, so it occupies the space of the control it stands in for." :code="lineCode" :react="lineCodeReact">
			<EcoSkeleton layout="line" label="Loading cost centres…" />
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
