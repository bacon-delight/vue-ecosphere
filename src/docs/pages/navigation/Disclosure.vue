<script setup lang="ts">
import { ref } from "vue";
import { EcoDisclosure, EcoDisclosureGroup } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const timingOpen = ref(false);

const basicCode = `<EcoDisclosure v-model:open="open" title="Task timing and worker details">
  <dl class="kv"><dt>Task</dt><dd>T-58213</dd><dt>Attempts</dt><dd>1 of 3</dd>…</dl>
</EcoDisclosure>`;
const basicCodeReact = `<EcoDisclosure open={open} onOpenChange={setOpen} title="Task timing and worker details">
  <dl className="kv"><dt>Task</dt><dd>T-58213</dd><dt>Attempts</dt><dd>1 of 3</dd>…</dl>
</EcoDisclosure>`;

const countCode = `<EcoDisclosure title="Details needing attention" :count="3" open>
  <ul><li>No signed date was found in the contract.</li>…</ul>
</EcoDisclosure>

<EcoDisclosure title="Extraction notes" :count="0" meta="None recorded" disabled />`;
const countCodeReact = `<EcoDisclosure title="Details needing attention" count={3} defaultOpen>
  <ul><li>No signed date was found in the contract.</li>…</ul>
</EcoDisclosure>

<EcoDisclosure title="Extraction notes" count={0} meta="None recorded" disabled />`;

const tableCode = `<EcoDisclosure title="Invoice lines" :count="4" meta="Total 4,539.25" open>
  <div class="tablewrap"><table class="table table--compact">…</table></div>
</EcoDisclosure>`;
const tableCodeReact = `<EcoDisclosure title="Invoice lines" count={4} meta="Total 4,539.25" defaultOpen>
  <div className="tablewrap"><table className="table table--compact">…</table></div>
</EcoDisclosure>`;

const groupCode = `<EcoDisclosureGroup>
  <EcoDisclosure title="Payment terms" open>…</EcoDisclosure>
  <EcoDisclosure title="Delivery" meta="Incoterms DAP">…</EcoDisclosure>
  <EcoDisclosure title="Price lists" :count="2">…</EcoDisclosure>
  <EcoDisclosure title="Amendments" meta="None yet" disabled />
</EcoDisclosureGroup>

<EcoDisclosureGroup exclusive>
  <EcoDisclosure title="What counts as a late delivery?" open>…</EcoDisclosure>
  <EcoDisclosure title="How are disputed invoices handled?">…</EcoDisclosure>
  <EcoDisclosure title="When does a new catalogue apply?">…</EcoDisclosure>
</EcoDisclosureGroup>`;
const groupCodeReact = `<EcoDisclosureGroup>
  <EcoDisclosure title="Payment terms" defaultOpen>…</EcoDisclosure>
  <EcoDisclosure title="Delivery" meta="Incoterms DAP">…</EcoDisclosure>
  <EcoDisclosure title="Price lists" count={2}>…</EcoDisclosure>
  <EcoDisclosure title="Amendments" meta="None yet" disabled />
</EcoDisclosureGroup>

<EcoDisclosureGroup exclusive>
  <EcoDisclosure title="What counts as a late delivery?" defaultOpen>…</EcoDisclosure>
  <EcoDisclosure title="How are disputed invoices handled?">…</EcoDisclosure>
  <EcoDisclosure title="When does a new catalogue apply?">…</EcoDisclosure>
</EcoDisclosureGroup>`;

const rows = [
	{ name: "title", type: "string", description: "One short line of plain text (#title slot). Never put a control inside the summary.", react: { type: "ReactNode", description: "One short line: text or a node. Never put a control inside the summary." } },
	{ name: "v-model:open", type: "boolean", default: "false", description: "Open state, kept in step with the native details element.", react: { name: "open / defaultOpen / onOpenChange" } },
	{ name: "count", type: "number | string", description: "Small pill for how many items the body holds (disc__n)." },
	{ name: "meta", type: "string", description: "A figure or short fact at the end of the line (disc__m, #meta slot).", react: { type: "ReactNode", description: "A figure or short fact at the end of the line (disc__m): text or a node." } },
	{ name: "disabled", type: "boolean", default: "false", description: "Disabled-looking: aria-disabled, toggle cancelled, meta becomes the described reason. Stays focusable." },
	{ name: "EcoDisclosureGroup exclusive", type: "boolean", default: "false", description: "The discs accordion; exclusive keeps one open at a time (details[name])." },
	{ name: "@toggle", type: "(open: boolean) => void", description: "Opened or closed by the reader." },
];
</script>

<template>
	<DocPage
		group="Navigation"
		title="Disclosure"
		summary="A section that shows its summary line and hides its detail until opened, on native details and summary — alone, or stacked in a bordered accordion."
		:components="['EcoDisclosure', 'EcoDisclosureGroup']"
	>
		<DemoBlock title="Closed and open" description="Secondary detail most readers skip." :code="basicCode" :react="basicCodeReact" column>
			<EcoDisclosure v-model:open="timingOpen" title="Task timing and worker details">
				<dl class="kv">
					<dt>Task</dt>
					<dd>T-58213</dd>
					<dt>Attempts</dt>
					<dd>1 of 3</dd>
					<dt>Queued</dt>
					<dd>24 Nov 2026, 09:12</dd>
					<dt>Finished</dt>
					<dd>24 Nov 2026, 09:14</dd>
				</dl>
			</EcoDisclosure>
			<p class="caption" style="margin: 0; color: var(--text-secondary)">v-model:open = {{ timingOpen }}</p>
		</DemoBlock>

		<DemoBlock title="With a count, and disabled-looking with the reason" :code="countCode" :react="countCodeReact" column>
			<EcoDisclosure title="Details needing attention" :count="3" :open="true">
				<ul>
					<li>No signed date was found in the contract.</li>
					<li>Price schedule B is referenced but not attached.</li>
					<li>Two delivery charges use different currencies.</li>
				</ul>
			</EcoDisclosure>
			<EcoDisclosure title="Extraction notes" :count="0" meta="None recorded" disabled />
		</DemoBlock>

		<DemoBlock title="Open, with a value and a table" :code="tableCode" :react="tableCodeReact" column>
			<EcoDisclosure title="Invoice lines" :count="4" meta="Total 4,539.25" :open="true">
				<div class="tablewrap">
					<table class="table table--compact">
						<thead>
							<tr>
								<th scope="col">Line</th>
								<th scope="col">Description</th>
								<th scope="col" class="col-num">Quantity</th>
								<th scope="col" class="col-num">Amount</th>
							</tr>
						</thead>
						<tbody>
							<tr><th scope="row">1</th><td>Corrugated boxes, size 4</td><td class="col-num">1,200</td><td class="col-num">2,160.00</td></tr>
							<tr><th scope="row">2</th><td>Printed sleeves</td><td class="col-num">800</td><td class="col-num">1,456.00</td></tr>
							<tr><th scope="row">3</th><td>Pallet wrap</td><td class="col-num">40</td><td class="col-num">611.25</td></tr>
							<tr><th scope="row">4</th><td>Delivery</td><td class="col-num">1</td><td class="col-num">312.00</td></tr>
						</tbody>
					</table>
				</div>
			</EcoDisclosure>
		</DemoBlock>

		<DemoBlock
			title="Accordion"
			description="Left: each opens on its own. Right: exclusive, one open at a time, for parallel answers such as FAQs."
			:code="groupCode"
			:react="groupCodeReact"
		>
			<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)); gap: 24px; align-items: start; width: 100%">
				<EcoDisclosureGroup>
					<EcoDisclosure title="Payment terms" :open="true">
						<dl class="kv">
							<dt>Due</dt>
							<dd>30 days from invoice</dd>
							<dt>Early payment</dt>
							<dd>2% within 10 days</dd>
							<dt>Currency</dt>
							<dd>EUR</dd>
						</dl>
					</EcoDisclosure>
					<EcoDisclosure title="Delivery" meta="Incoterms DAP">
						<p class="body-sm">Goods are delivered to the named warehouse. The supplier carries the risk until unloading.</p>
					</EcoDisclosure>
					<EcoDisclosure title="Price lists" :count="2">
						<ul>
							<li>Catalogue prices, spring 2026</li>
							<li>Volume discounts</li>
						</ul>
					</EcoDisclosure>
					<EcoDisclosure title="Amendments" meta="None yet" disabled />
				</EcoDisclosureGroup>
				<EcoDisclosureGroup exclusive>
					<EcoDisclosure title="What counts as a late delivery?" :open="true">
						<p class="body-sm">Any delivery that arrives more than two working days after the confirmed date.</p>
					</EcoDisclosure>
					<EcoDisclosure title="How are disputed invoices handled?">
						<p class="body-sm">The disputed lines are held, and the rest of the invoice is paid on its normal terms.</p>
					</EcoDisclosure>
					<EcoDisclosure title="When does a new catalogue apply?">
						<p class="body-sm">From the first order placed after its effective date. Open orders keep their original prices.</p>
					</EcoDisclosure>
				</EcoDisclosureGroup>
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
