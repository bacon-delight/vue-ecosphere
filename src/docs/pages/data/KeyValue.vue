<script setup lang="ts">
import { EcoKeyValue, type KeyValueItem } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const seats: KeyValueItem[] = [
	{ term: "Seats", value: "1,012", num: true },
	{ term: "Students", value: "916", num: true },
	{ term: "Spare", value: "96", num: true },
	{ term: "Largest section", value: "Grade 9-B · 44" },
];

const admission: KeyValueItem[] = [
	{ term: "Applicant", value: "Aarav Nilesh Shah" },
	{ term: "Applying to", value: "Grade 6" },
	{ term: "Cycle", value: "2027–28", num: true },
	{ term: "Guardian", value: "Nilesh Shah · +91 98200 11234" },
	{ term: "Previous school", value: "St Xavier’s High School, Andheri — a name long enough to wrap onto a second line inside its own column" },
];

const product: KeyValueItem[] = [
	{ term: "Name", value: "Ceramic pour-over kettle, 1.2 litre, matte stone glaze" },
	{ term: "SKU", value: "SKU-CK12-STONE-0042-EU-RETAIL-2026-B", num: true },
	{ term: "Category", value: "Kitchen · Brewing" },
	{ term: "Supplier", value: null },
	{ term: "Fragile", value: true },
	{ term: "Discontinued", value: false },
];

const stock: KeyValueItem[] = [
	{ term: "Unit price", value: "24.90", num: true },
	{ term: "Units in stock", value: "1,284", num: true },
	{ term: "Reorder point", value: "300", num: true },
	{ term: "Warehouse", value: "North distribution centre, aisle 14, bay C" },
	{ term: "Last stocktake", value: "12 Nov 2026" },
	{ term: "Next delivery", value: null },
];

const plain = `<EcoKeyValue :items="[
  { term: 'Seats', value: '1,012', num: true },
  { term: 'Students', value: '916', num: true },
  { term: 'Spare', value: '96', num: true },
  { term: 'Largest section', value: 'Grade 9-B · 44' },
]" />`;
const plainReact = `<EcoKeyValue
  items={[
    { term: "Seats", value: "1,012", num: true },
    { term: "Students", value: "916", num: true },
    { term: "Spare", value: "96", num: true },
    { term: "Largest section", value: "Grade 9-B · 44" },
  ]}
/>`;

const card = `<div class="card">
  <div class="card__body">
    <p class="eyebrow">Admission record</p>
    <EcoKeyValue :items="admission" style="margin-top: 14px" />
  </div>
</div>`;
const cardReact = `<div className="card">
  <div className="card__body">
    <p className="eyebrow">Admission record</p>
    <EcoKeyValue items={admission} style={{ marginTop: 14 }} />
  </div>
</div>`;

const grid = `<EcoKeyValue grid title="Product" :items="[
  { term: 'Name', value: 'Ceramic pour-over kettle, 1.2 litre, matte stone glaze' },
  { term: 'SKU', value: 'SKU-CK12-STONE-0042-EU-RETAIL-2026-B', num: true },
  { term: 'Supplier', value: null },   // em dash + “Not recorded”
  { term: 'Fragile', value: true },    // “Yes”
]" />
<EcoKeyValue grid title="Stock and pricing" :items="stock" />`;
const gridReact = `<EcoKeyValue
  grid
  title="Product"
  items={[
    { term: "Name", value: "Ceramic pour-over kettle, 1.2 litre, matte stone glaze" },
    { term: "SKU", value: "SKU-CK12-STONE-0042-EU-RETAIL-2026-B", num: true },
    { term: "Supplier", value: null }, // em dash + “Not recorded”
    { term: "Fragile", value: true },  // “Yes”
  ]}
/>
<EcoKeyValue grid title="Stock and pricing" items={stock} />`;

const rows = [
	{ name: "items", type: "{ term, value?, num? }[]", description: "The facts, already formatted. Booleans read Yes / No; null, undefined or an empty string shows the muted dash." },
	{ name: "#default", type: "slot", description: "Raw dt / dd pairs instead of items.", react: { name: "children", type: "ReactNode" } },
	{ name: "grid", type: "boolean", default: "false", description: "Facts grid (kv--grid): term over value, as many columns as fit." },
	{ name: "title", type: "string", description: "Section heading (kv__h) above the list." },
	{ name: "as", type: '"h2" | "h3" | "h4"', default: '"h3"', description: "Heading level for title." },
	{ name: "emptyText", type: "string", default: '"Not recorded"', description: "Screen-reader words for an empty value." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Key–value"
		summary="A real dl for the facts of one record: term in muted ink, value in primary."
		:components="['EcoKeyValue']"
	>
		<DemoBlock
			title="On its own"
			description="The label column hugs the longest term; a long value wraps inside its own column. Put num on figures so a column of them aligns."
			:code="plain"
			:react="plainReact"
		>
			<div style="max-width: 360px; width: 100%"><EcoKeyValue :items="seats" /></div>
		</DemoBlock>

		<DemoBlock
			title="Inside a card"
			description="In a card body, under an eyebrow naming the record."
			:code="card"
			:react="cardReact"
			canvas
		>
			<div class="card" style="max-width: 520px; width: 100%">
				<div class="card__body">
					<p class="eyebrow">Admission record</p>
					<EcoKeyValue :items="admission" style="margin-top: 14px" />
				</div>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Facts grid, with section headings"
			description="For a full record. A missing value is information: show the dash, never a blank dd or a dropped fact."
			:code="grid"
			:react="gridReact"
			canvas
		>
			<div class="card" style="width: 100%">
				<div class="card__body">
					<EcoKeyValue grid title="Product" :items="product" />
					<EcoKeyValue grid title="Stock and pricing" :items="stock" />
				</div>
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
