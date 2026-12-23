<script setup lang="ts">
import { ref } from "vue";
import { EcoNumberField } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const qty = ref<number | null>(12);
const seats = ref<number | null>(8);
const timeout = ref<number | null>(30);
const retries = ref<number | null>(14);
const mark = ref<number | null>(37.5);

const plain = `<EcoNumberField v-model="qty" label="Quantity" hint="Whole units only." first />`;
const plainReact = `const [qty, setQty] = useState<number | null>(12);

<EcoNumberField value={qty} onChange={setQty} label="Quantity" hint="Whole units only." first />`;
const stepper = `<EcoNumberField v-model="seats" label="Seats" stepper :min="1" first />`;
const stepperReact = `const [seats, setSeats] = useState<number | null>(8);

<EcoNumberField value={seats} onChange={setSeats} label="Seats" stepper min={1} first />`;
const unit = `<EcoNumberField v-model="timeout" label="Timeout" stepper unit="sec"
  :min="5" :max="300" :step="5" hint="Between 5 and 300 seconds." first />`;
const unitReact = `const [timeout, setTimeout] = useState<number | null>(30);
<EcoNumberField value={timeout} onChange={setTimeout} label="Timeout" stepper unit="sec"
  min={5} max={300} step={5} hint="Between 5 and 300 seconds." first />`;
const decimal = `<EcoNumberField v-model="mark" label="Mark" unit="/ 50" :step="0.5"
  :min="0" :max="50" hint="Half marks allowed." first />`;
const decimalReact = `<EcoNumberField value={mark} onChange={setMark} label="Mark" unit="/ 50" step={0.5}
  min={0} max={50} hint="Half marks allowed." first />`;
const range = `<EcoNumberField v-model="retries" label="Retries" stepper :min="0"
  :error="(retries ?? 0) > 10 ? 'Ten retries is the most this plan allows.' : undefined" first />`;
const rangeReact = `const [retries, setRetries] = useState<number | null>(14);

<EcoNumberField value={retries} onChange={setRetries} label="Retries" stepper min={0}
  error={(retries ?? 0) > 10 ? "Ten retries is the most this plan allows." : undefined} first />`;

const rows = [
	{ name: "v-model", type: "number | null", default: "null", description: "The figure; null while the box is empty or holds text that is not a number (the input is then aria-invalid). With :model-value and @update:model-value the parent may refuse a figure, or take it later: once the field is left, it shows the figure the parent holds.", react: { description: "The figure; null while the box is empty or holds text that is not a number (the input is then aria-invalid)." } },
	{ name: "v-model:unusable", type: "boolean", default: "false", description: "True while the field shows text that cannot be used, such as 4o or - alone, so the model holds something else. Block saving on it. A figure outside min/max is the model’s value, so it does not count. Each field needs a flag of its own, and only the field sets it: cleared by the page while the text is still there, it comes back once. One flag for a whole form: EcoFieldGroup. Back to false when the text is corrected, the model changes (an empty model while the person is still typing is not such a change), the field is disabled or removed, or reset() is called.", react: false as const },
	{ name: "reset()", type: "method, on a template ref", description: "Shows the model again and drops text that cannot be used. Setting the value the model already holds (null to null) is no change, so a form reused for another record needs a :key per record on its fields, or reset().", react: false as const },
	{ name: "Commas", type: "—", description: "Read only as thousands signs in their place: 1,250 or 12,34,567, with decimals after a point. Any other comma (4,5) cannot be used, because it could mean 4.5 or 45.", react: false as const },
	{ name: "stepper", type: "boolean", default: "false", description: "Decrease and increase buttons, side by side, only where a person nudges the value. ArrowUp/ArrowDown step too." },
	{ name: "min / max", type: "number", description: "Bounds. A stepper disables at the end of its range. A typed figure outside them stays as typed and is flagged: aria-invalid plus a range error in place of the hint. The model holds the typed figure, so check the range before saving." },
	{ name: "clamp", type: "boolean", default: "false", description: "Pull a typed figure outside min/max back to the nearest bound when the field is left, instead of flagging it. Use only where a silent correction cannot mislead (a page size, a zoom level), never for data entry." },
	{ name: "rangeError", type: "string", description: "The error shown while the figure is outside min/max. Defaults to “Enter a number from 0 to 50.”, “Enter 1 or more.” or “Enter 600 or less.”. An `error` prop wins over it." },
	{ name: "unusableError", type: "string", description: "The error shown while the text is not a number. Defaults to “Enter a number, as in 12.”, or with a fractional step “Enter a number, with a point for decimals: 4.5.”. An `error` prop wins over it. In a narrow table cell give a short one (“Not a number”).", react: false as const },
	{ name: "step", type: "number", default: "1", description: "Stepper increment. A fractional step brings up the decimal keypad (inputmode=decimal)." },
	{ name: "inputmode", type: "string", description: "Passed to the input and wins over the default (numeric, or decimal for a fractional step)." },
	{ name: "unit", type: "string", description: "Unit inside the box (input__unit), never in the label." },
	{ name: "label / required / hint / error / invalid / first", type: "—", description: "Field props. Say the range in the hint." },
	{ name: "increaseLabel / decreaseLabel", type: "string", default: '"Increase" / "Decrease"', description: "Stepper button names." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Number field"
		summary="An editable figure in tabular figures, with optional steppers and a unit inside the box."
		:components="['EcoNumberField']"
	>
		<DemoBlock title="Number" description="A text input with inputmode=numeric (decimal for a fractional step), never type=number." :code="plain" :react="plainReact" column>
			<div style="max-width: 240px"><EcoNumberField v-model="qty" label="Quantity" hint="Whole units only." first /></div>
			<p class="caption">Value: <code class="doc-code-inline">{{ JSON.stringify(qty) }}</code></p>
		</DemoBlock>
		<DemoBlock title="Stepper" :code="stepper" :react="stepperReact" column>
			<div style="max-width: 240px"><EcoNumberField v-model="seats" label="Seats" stepper :min="1" first /></div>
			<p class="caption">Value: <code class="doc-code-inline">{{ JSON.stringify(seats) }}</code></p>
		</DemoBlock>
		<DemoBlock title="With a unit" description="Step down to 5 and the down button disables. Type 900 and leave the field: it becomes 300." :code="unit" :react="unitReact" column>
			<div style="max-width: 240px">
				<EcoNumberField
					v-model="timeout"
					label="Timeout"
					stepper
					unit="sec"
					:min="5"
					:max="300"
					:step="5"
					hint="Between 5 and 300 seconds."
					first
				/>
			</div>
		</DemoBlock>
		<DemoBlock
			title="Decimal"
			description="A fractional step switches the touch keypad to inputmode=decimal, so the point can be typed."
			:code="decimal" :react="decimalReact"
			column
		>
			<div style="max-width: 240px">
				<EcoNumberField v-model="mark" label="Mark" unit="/ 50" :step="0.5" :min="0" :max="50" hint="Half marks allowed." first />
			</div>
			<p class="caption">Value: <code class="doc-code-inline">{{ JSON.stringify(mark) }}</code></p>
		</DemoBlock>
		<DemoBlock title="Out of range" description="Step below 11 to clear the error." :code="range" :react="rangeReact" column>
			<div style="max-width: 240px">
				<EcoNumberField
					v-model="retries"
					label="Retries"
					stepper
					:min="0"
					:error="(retries ?? 0) > 10 ? 'Ten retries is the most this plan allows.' : undefined"
					first
				/>
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
