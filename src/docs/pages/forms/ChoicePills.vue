<script setup lang="ts">
import { ref } from "vue";
import { EcoChoicePills } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const opts = (xs: string[]) => xs.map((x) => ({ label: x, value: x }));
const sectionOptions = ref(opts(["A", "B", "C", "D", "E"]));
const sections = ref(["A", "B", "C"]);
const days = ref(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
const periods = ref(["P1", "P2", "P4"]);
const added = ref(0);

function addSection() {
	const next = String.fromCharCode(65 + sectionOptions.value.length);
	sectionOptions.value = [...sectionOptions.value, { label: next, value: next }];
	added.value++;
}

const escape = `<EcoChoicePills v-model="sections" label="Sections" :options="sectionOptions"
  addable add-label="Stream instead" @add="…" />`;
const escapeReact = `const [sections, setSections] = useState(["A", "B", "C"]);

<EcoChoicePills value={sections} onChange={setSections} label="Sections" options={sectionOptions}
  addable addLabel="Stream instead" onAdd={() => …} />`;
const weekdays = `<EcoChoicePills v-model="days" label="Working days"
  :options="['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d) => ({ label: d, value: d }))" />`;
const weekdaysReact = `const [days, setDays] = useState(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);

<EcoChoicePills value={days} onChange={setDays} label="Working days"
  options={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => ({ label: d, value: d }))} />`;
const periodsCode = `<EcoChoicePills v-model="periods" label="Periods"
  :options="['P1','P2','P3','P4','P5','P6','P7','P8'].map((p) => ({ label: p, value: p }))" />`;
const periodsCodeReact = `const [periods, setPeriods] = useState(["P1", "P2", "P4"]);

<EcoChoicePills value={periods} onChange={setPeriods} label="Periods"
  options={["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8"].map((p) => ({ label: p, value: p }))} />`;

const rows = [
	{ name: "v-model", type: "(string | number)[]", default: "[]", description: "The chosen values." },
	{ name: "options", type: "EcoOption[]", description: "Short values in a closed set." },
	{ name: "label", type: "string", description: "Accessible name of the group." },
	{ name: "addable", type: "boolean", default: "false", description: "One dashed pill--add at the end — the escape from the enumeration." },
	{ name: "addLabel", type: "string", default: '"Add"', description: "Text of the add pill (or use the #add slot).", react: { description: "Text of the add pill (or pass add, a node that replaces it)." } },
	{ name: "disabled", type: "boolean", default: "false", description: "Disable every pill." },
	{ name: "@add", type: "() => void", description: "The add pill was pressed." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Choice pills"
		summary="Many small values chosen at once: sections, working days, periods."
		:components="['EcoChoicePills']"
	>
		<DemoBlock
			title="Sections, with an escape from the enumeration"
			description="The dashed pill is not another value; here it adds a section to show the event."
			:code="escape" :react="escapeReact"
			column
		>
			<EcoChoicePills v-model="sections" label="Sections" :options="sectionOptions" addable add-label="Stream instead" @add="addSection" />
			<p class="caption">Value: <code class="doc-code-inline">{{ JSON.stringify(sections) }}</code> · add pressed {{ added }}×</p>
		</DemoBlock>
		<DemoBlock title="Working days" :code="weekdays" :react="weekdaysReact" column>
			<EcoChoicePills v-model="days" label="Working days" :options="opts(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])" />
			<p class="caption">Value: <code class="doc-code-inline">{{ JSON.stringify(days) }}</code></p>
		</DemoBlock>
		<DemoBlock title="Periods a subject may fall in" :code="periodsCode" :react="periodsCodeReact" column>
			<EcoChoicePills v-model="periods" label="Periods" :options="opts(['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8'])" />
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
