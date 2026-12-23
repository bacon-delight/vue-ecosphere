<script setup lang="ts">
import { ref } from "vue";
import { EcoTimePicker } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const sendAt = ref("09:30");
const reminder = ref("");

const field = `<EcoTimePicker v-model="sendAt" label="Send at" hint="Your timezone, GMT+5:30."
  start="08:00" end="14:00" :step="30" first />`;
const fieldReact = `const [sendAt, setSendAt] = useState("09:30");

<EcoTimePicker value={sendAt} onChange={setSendAt} label="Send at" hint="Your timezone, GMT+5:30."
  start="08:00" end="14:00" step={30} first />`;
const empty = `<EcoTimePicker v-model="reminder" label="Reminder" placeholder="HH:MM AM" first />`;
const emptyReact = `const [reminder, setReminder] = useState("");

<EcoTimePicker value={reminder} onChange={setReminder} label="Reminder" placeholder="HH:MM AM" first />`;

const rows = [
	{ name: "v-model", type: "string", default: '""', description: "24-hour HH:mm. The field shows 09:30 AM and stays typeable. With :model-value and @update:model-value the parent may refuse a time, or take it later: until it does, the field shows the time the parent holds.", react: { description: "24-hour HH:mm (defaultValue when uncontrolled). The field shows 09:30 AM and stays typeable; a typed time commits on the native change event (blur or Enter)." } },
	{ name: "v-model:open", type: "boolean", default: "false", description: "Whether the list is open." },
	{ name: "v-model:unusable", type: "boolean", default: "false", description: "True while the field shows text that cannot be used, such as 25:00, so the model holds something else. Block saving on it. Each field needs a flag of its own, and only the field sets it: cleared by the page while the text is still there, it comes back once. One flag for a whole form: EcoFieldGroup. Back to false as soon as the text can be used or the box is empty (the value itself follows when the field is left, or by the press on Save), the model changes, the field is disabled or removed, or reset() is called.", react: false as const },
	{ name: "reset()", type: "method, on a template ref", description: "Shows the model again and drops text that cannot be used. Setting the value the model already holds (null to null) is no change, so a form reused for another record needs a :key per record on its fields, or reset().", react: false as const },
	{ name: "step", type: "number", default: "30", description: "Minutes between options." },
	{ name: "start / end", type: "string", default: '"08:00" / "18:00"', description: "First and last option, HH:mm. Offer the times people actually pick." },
	{ name: "hour12", type: "boolean", default: "true", description: "09:30 AM rather than 09:30." },
	{ name: "unusableError", type: "string", description: "The error shown while the text is not a time. Defaults to “Enter a time as in 09:30 AM.”. An `error` prop wins over it. In a narrow table cell give a short one (“Not a time”).", react: false as const },
	{ name: "label / required / hint / error / invalid / first / disabled / placeholder / id", type: "—", description: "Field props. Say the timezone in the hint." },
	{ name: "Keyboard", type: "—", description: "ArrowDown opens; arrows, Home and End move, Enter picks, Escape closes." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Time picker"
		summary="A time field and the list of times that opens from it."
		:components="['EcoTimePicker']"
	>
		<DemoBlock
			title="Time field"
			description="Times are banded Morning and Afternoon. Type any time the list does not hold."
			:code="field" :react="fieldReact"
			column
		>
			<div style="max-width: 240px; min-height: 330px">
				<EcoTimePicker v-model="sendAt" label="Send at" hint="Your timezone, GMT+5:30." start="08:00" end="14:00" :step="30" first />
				<p class="caption" style="margin-top: 12px">Value: <code class="doc-code-inline">{{ JSON.stringify(sendAt) }}</code></p>
			</div>
		</DemoBlock>
		<DemoBlock title="Empty" :code="empty" :react="emptyReact" column>
			<div style="max-width: 240px; min-height: 330px">
				<EcoTimePicker v-model="reminder" label="Reminder" placeholder="HH:MM AM" first />
				<p class="caption" style="margin-top: 12px">Value: <code class="doc-code-inline">{{ JSON.stringify(reminder) }}</code></p>
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
