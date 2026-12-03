<script setup lang="ts">
import { ref } from "vue";
import { EcoSegmented, type EcoSegmentedOption } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const stages = [
	{ label: "All", value: "all", count: 268 },
	{ label: "Received", value: "received", count: 78 },
	{ label: "Assessed", value: "assessed", count: 48 },
	{ label: "Offered", value: "offered", count: 142 },
	{ label: "Confirmed", value: "confirmed", count: 118 },
];
const marks: EcoSegmentedOption<string>[] = [
	{ label: "Present", value: "present", mark: "p" },
	{ label: "Absent", value: "absent", mark: "a" },
	{ label: "Late", value: "late", mark: "l" },
];

const stage = ref<string | null>("all");
const rowA = ref<string | null>("present");
const rowB = ref<string | null>("absent");
const rowC = ref<string | null>("late");

const counts = `<EcoSegmented v-model="stage" label="Stage" :options="[
  { label: 'All', value: 'all', count: 268 },
  { label: 'Received', value: 'received', count: 78 },
  …
]" />`;
const countsReact = `const [stage, setStage] = useState<string | null>("all");

<EcoSegmented value={stage} onChange={setStage} label="Stage" options={[
  { label: "All", value: "all", count: 268 },
  { label: "Received", value: "received", count: 78 },
  …
]} />`;
const tight = `<EcoSegmented v-model="mark" label="Mark" tight :options="[
  { label: 'Present', value: 'present', mark: 'p' },
  { label: 'Absent', value: 'absent', mark: 'a' },
  { label: 'Late', value: 'late', mark: 'l' },
]" />`;
const tightReact = `const [mark, setMark] = useState<string | null>("present");

<EcoSegmented value={mark} onChange={setMark} label="Mark" tight options={[
  { label: "Present", value: "present", mark: "p" },
  { label: "Absent", value: "absent", mark: "a" },
  { label: "Late", value: "late", mark: "l" },
]} />`;

const rows = [
	{ name: "v-model", type: "string | number | null", default: "null", description: "The chosen value — options are mutually exclusive." },
	{ name: "options", type: "EcoSegmentedOption[]", description: "{ label, value, count?, mark?, disabled? } — the count shows inside the option." },
	{ name: "mark", type: '"p" | "a" | "l"', description: "On an option: colours it when selected (present, absent, late)." },
	{ name: "tight", type: "boolean", default: "false", description: "Narrow padding for a control repeated down a column." },
	{ name: "label", type: "string", description: "Accessible name of the group." },
	{ name: "disabled", type: "boolean", default: "false", description: "Disable every option." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Segmented"
		summary="A filter over one dimension where the options are few, exclusive, and worth seeing at once."
		:components="['EcoSegmented']"
	>
		<DemoBlock title="Stages, with the count inside each option" :code="counts" :react="countsReact" column>
			<div><EcoSegmented v-model="stage" label="Stage" :options="stages" /></div>
			<p class="caption">Value: <code class="doc-code-inline">{{ JSON.stringify(stage) }}</code></p>
		</DemoBlock>
		<DemoBlock title="seg--tight, with the three register marks" :code="tight" :react="tightReact">
			<EcoSegmented v-model="rowA" label="Mark" tight :options="marks" />
			<EcoSegmented v-model="rowB" label="Mark" tight :options="marks" />
			<EcoSegmented v-model="rowC" label="Mark" tight :options="marks" />
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
