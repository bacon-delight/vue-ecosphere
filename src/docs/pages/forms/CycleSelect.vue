<script setup lang="ts">
import { ref } from "vue";
import { EcoCycleSelect } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const cycles = [
	{ label: "2027–28", value: "2027" },
	{ label: "2026–27", value: "2026" },
	{ label: "2025–26", value: "2025" },
];
const terms = [
	{ label: "Term 1", value: 1 },
	{ label: "Term 2", value: 2 },
	{ label: "Term 3", value: 3 },
];
const years = [
	{ label: "2026–27", value: "2026" },
	{ label: "2025–26", value: "2025" },
];

const cycle = ref<string | null>("2027");
const term = ref<number | null>(2);
const year = ref<string | null>("2026");

const basic = `<EcoCycleSelect v-model="cycle" label="Cycle" :options="[
  { label: '2027–28', value: '2027' },
  { label: '2026–27', value: '2026' },
  { label: '2025–26', value: '2025' },
]" />`;
const basicReact = `const [cycle, setCycle] = useState<string | null>("2027");

<EcoCycleSelect value={cycle} onChange={setCycle} label="Cycle" options={[
  { label: "2027–28", value: "2027" },
  { label: "2026–27", value: "2026" },
  { label: "2025–26", value: "2025" },
]} />`;
const scopes = `<EcoCycleSelect v-model="term" label="Term" :options="terms" />
<EcoCycleSelect v-model="year" label="Year" :options="years" />`;
const scopesReact = `const [term, setTerm] = useState<number | null>(2);
const [year, setYear] = useState<string | null>("2026");

<EcoCycleSelect value={term} onChange={setTerm} label="Term" options={terms} />
<EcoCycleSelect value={year} onChange={setYear} label="Year" options={years} />`;

const rows = [
	{ name: "v-model", type: "string | number | null", default: "null", description: "The scope the screen shows." },
	{ name: "v-model:open", type: "boolean", default: "false", description: "Whether the menu is open." },
	{ name: "label", type: "string", description: "The key inside the button in small caps: Cycle, Term, Year." },
	{ name: "options", type: "EcoOption[]", description: "{ label, value, disabled? }" },
	{ name: "disabled", type: "boolean", default: "false", description: "Disable the trigger." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Cycle select"
		summary="The header control that says which cycle, year or term the whole screen is showing."
		:components="['EcoCycleSelect']"
	>
		<DemoBlock
			title="Cycle"
			description="Put it first in pacts, ahead of the buttons: scope is read before action."
			:code="basic" :react="basicReact"
			column
		>
			<div style="min-height: 190px">
				<EcoCycleSelect v-model="cycle" label="Cycle" :options="cycles" />
				<p class="caption" style="margin-top: 12px">Value: <code class="doc-code-inline">{{ JSON.stringify(cycle) }}</code></p>
			</div>
		</DemoBlock>
		<DemoBlock title="Other scopes" :code="scopes" :react="scopesReact" column>
			<div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 12px; min-height: 170px">
				<EcoCycleSelect v-model="term" label="Term" :options="terms" />
				<EcoCycleSelect v-model="year" label="Year" :options="years" />
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
