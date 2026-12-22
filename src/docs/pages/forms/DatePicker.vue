<script setup lang="ts">
import { ref } from "vue";
import { EcoDatePicker, EcoFieldGrid } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const start = ref("2026-08-08");
const due = ref("");
const from = ref("2026-08-01");
const to = ref("2026-08-31");

const field = `<EcoDatePicker v-model="start" label="Start date" hint="DD/MM/YYYY" first />`;
const fieldReact = `const [start, setStart] = useState("2026-08-08");

<EcoDatePicker value={start} onChange={setStart} label="Start date" hint="DD/MM/YYYY" first />`;
const empty = `<EcoDatePicker v-model="due" label="Due date" placeholder="DD/MM/YYYY" first />`;
const emptyReact = `const [due, setDue] = useState("");

<EcoDatePicker value={due} onChange={setDue} label="Due date" placeholder="DD/MM/YYYY" first />`;
const range = `<EcoFieldGrid first>
  <EcoDatePicker v-model="from" label="From" :max="to" />
  <EcoDatePicker v-model="to" label="To" :min="from" />
</EcoFieldGrid>`;
const rangeReact = `const [from, setFrom] = useState("2026-08-01");
const [to, setTo] = useState("2026-08-31");

<EcoFieldGrid first>
  <EcoDatePicker value={from} onChange={setFrom} label="From" max={to} />
  <EcoDatePicker value={to} onChange={setTo} label="To" min={from} />
</EcoFieldGrid>`;

const rows = [
	{ name: "v-model", type: "string", default: '""', description: "ISO date, YYYY-MM-DD. The field shows DD/MM/YYYY and stays typeable. With :model-value and @update:model-value the parent may refuse a date, or take it later: until it does, the field shows the date the parent holds.", react: { description: "ISO date, YYYY-MM-DD (defaultValue when uncontrolled). The field shows DD/MM/YYYY and stays typeable; a typed date commits on the native change event (blur or Enter)." } },
	{ name: "v-model:open", type: "boolean", default: "false", description: "Whether the calendar is open." },
	{ name: "v-model:unusable", type: "boolean", default: "false", description: "True while the field shows text that cannot be used, such as 31/02 or a date outside min/max, so the model holds something else. Block saving on it. Each field needs a flag of its own, and only the field sets it: cleared by the page while the text is still there, it comes back once. One flag for a whole form: EcoFieldGroup. Back to false as soon as the text can be used or the box is empty (the value itself follows when the field is left, or by the press on Save), the model changes, the field is disabled or removed, or reset() is called.", react: false as const },
	{ name: "reset()", type: "method, on a template ref", description: "Shows the model again and drops text that cannot be used. Setting the value the model already holds (null to null) is no change, so a form reused for another record needs a :key per record on its fields, or reset().", react: false as const },
	{ name: "min / max", type: "string (ISO)", description: "Days outside the range are disabled, and a typed one cannot be used. When the range changes it is judged again: a typed date that is allowed now is offered." },
	{ name: "rangeError", type: "string", description: "The error shown while a typed date is outside min/max. Defaults to “Enter a date from 01/02/2026 to 31/12/2026.”, or “on or after”, “on or before”. An `error` prop wins over it.", react: false as const },
	{ name: "unusableError", type: "string", description: "The error shown while the text is not a date. Defaults to “Enter a date as in 31/12/2026.”. An `error` prop wins over it. In a narrow table cell give a short one (“Not a date”).", react: false as const },
	{ name: "locale", type: "string", default: '"en-GB"', description: "Month name, weekday letters and day labels." },
	{ name: "today", type: "string (ISO)", description: "Override today (is-today), e.g. for a fixed demo." },
	{ name: "todayLabel / applyLabel", type: "string", default: '"Today" / "Apply"', description: "Footer actions. Apply commits the chosen day." },
	{ name: "label / required / hint / error / invalid / first / disabled / placeholder / id", type: "—", description: "Field props. Put the format in the hint, not the placeholder." },
	{ name: "Keyboard", type: "—", description: "ArrowDown moves into the calendar, opening it if needed; arrows move by day/week, Home/End the week, PageUp/PageDown the month (Shift: year), Enter picks, Escape closes." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Date picker"
		summary="A date field and the month grid that opens from it."
		:components="['EcoDatePicker']"
	>
		<DemoBlock
			title="Date field"
			description="Click the field or press ArrowDown to open the calendar; type a date, or pick a day and Apply."
			:code="field" :react="fieldReact"
			column
		>
			<div style="max-width: 264px; min-height: 440px">
				<EcoDatePicker v-model="start" label="Start date" hint="DD/MM/YYYY" first />
				<p class="caption" style="margin-top: 12px">Value: <code class="doc-code-inline">{{ JSON.stringify(start) }}</code></p>
			</div>
		</DemoBlock>
		<DemoBlock title="Empty" :code="empty" :react="emptyReact" column>
			<div style="max-width: 264px; min-height: 440px">
				<EcoDatePicker v-model="due" label="Due date" placeholder="DD/MM/YYYY" first />
				<p class="caption" style="margin-top: 12px">Value: <code class="doc-code-inline">{{ JSON.stringify(due) }}</code></p>
			</div>
		</DemoBlock>
		<DemoBlock title="Range" description="Each end bounds the other with min and max." :code="range" :react="rangeReact" column>
			<div style="min-height: 440px">
				<EcoFieldGrid first>
					<EcoDatePicker v-model="from" label="From" :max="to" first />
					<EcoDatePicker v-model="to" label="To" :min="from" first />
				</EcoFieldGrid>
				<p class="caption" style="margin-top: 12px">Value: <code class="doc-code-inline">{{ from }} → {{ to }}</code></p>
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
