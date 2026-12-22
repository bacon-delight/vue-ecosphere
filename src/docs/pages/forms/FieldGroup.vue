<script setup lang="ts">
import { ref } from "vue";
import { EcoButton, EcoDatePicker, EcoFieldGrid, EcoFieldGroup, EcoNumberField, EcoTimePicker } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const bad = ref(false);
const day = ref("2026-08-08");
const time = ref("09:30");
const weight = ref<number | null>(12);

const form = `<script setup lang="ts">
const bad = ref(false);

async function save() {
  if (bad.value) return; // the press on Save may be what commits the text
  await api.save({ day: day.value, time: time.value, weight: weight.value });
}
<\/script>

<EcoFieldGroup v-model:unusable="bad">
  <EcoFieldGrid first>
    <EcoDatePicker v-model="day" label="Day" hint="DD/MM/YYYY" />
    <EcoTimePicker v-model="time" label="Time" hint="Your timezone." />
  </EcoFieldGrid>
  <EcoNumberField v-model="weight" label="Weightage" :step="0.5" hint="Decimals allowed." />
</EcoFieldGroup>
<EcoButton :disabled="bad" @click="save">Save</EcoButton>`;
const formReact = `// Not in react-ecosphere yet.`;

const rows = [
	{ name: "v-model:unusable", type: "boolean", default: "false", description: "True while any date, time or number field below shows text that cannot be used, so its model holds something else. Block saving on it: turn Save off, and check the flag in its handler too, because the press on Save may be what commits the text. Only the group sets it: cleared by the page while such text is still there, it comes back once. Two groups never share one flag. A figure outside min/max is the model’s value, so it does not count.", react: false as const },
	{ name: "default slot", type: "slot", description: "The fields, however deep, also in components of your own and in dialogs and drawers. The group adds no element around them.", react: false as const },
	{ name: "What counts", type: "—", description: "EcoDatePicker, EcoTimePicker and EcoNumberField. A field no longer counts once its text is corrected, its model changes, or it is reset, disabled or removed. One that is only out of sight (v-show, or a closed tab kept by KeepAlive) still counts, because its text is still there.", react: false as const },
	{ name: "Groups in groups", type: "—", description: "A field counts for every group around it. A drawer with a Save of its own can have its own group inside the page’s: while it is open with unusable text both know, and once it has closed neither does.", react: false as const },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Field group"
		summary="One flag for a form: whether any date, time or number field in it shows text that cannot be used. Vue only for now, not in react-ecosphere yet."
		:components="['EcoFieldGroup']"
	>
		<DemoBlock
			title="A form that knows"
			description="Type 12,5 as the weightage or 31/02/2026 as the day, and leave the field: it says what is wrong, and Save is off until it is right."
			:code="form" :react="formReact"
			column
		>
			<div style="max-width: 540px; min-height: 480px">
				<EcoFieldGroup v-model:unusable="bad">
					<EcoFieldGrid first>
						<EcoDatePicker v-model="day" label="Day" hint="DD/MM/YYYY" first />
						<EcoTimePicker v-model="time" label="Time" hint="Your timezone." first />
					</EcoFieldGrid>
					<EcoNumberField v-model="weight" label="Weightage" :step="0.5" hint="Decimals allowed." />
				</EcoFieldGroup>
				<div style="margin-top: 16px"><EcoButton :disabled="bad">Save</EcoButton></div>
				<p class="caption" style="margin-top: 12px">Unusable: <code class="doc-code-inline">{{ bad }}</code></p>
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
