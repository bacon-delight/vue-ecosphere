<script setup lang="ts">
import { ref } from "vue";
import { EcoSelectButton, EcoFieldGrid, EcoTextField } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const blocks = [
	{ label: "Block A", value: "a", hint: "9 rooms, 4 unassigned" },
	{ label: "Block B", value: "b", hint: "12 rooms, all assigned" },
	{ label: "Block C", value: "c", hint: "6 rooms, 1 unassigned" },
	{ label: "Annexe", value: "x", hint: "Closed until March", disabled: true },
];
const classes = [
	{ label: "Grade 8", value: 8 },
	{ label: "Grade 9", value: 9 },
	{ label: "Grade 10", value: 10 },
];
const labs = [
	{ label: "Lab 204", value: "204", hint: "32 seats" },
	{ label: "Lab 206", value: "206", hint: "24 seats" },
	{ label: "Lab 301", value: "301", hint: "40 seats" },
];

const block = ref<string | null>("a");
const grade = ref<number | null>(9);
const teacher = ref("Priya Nair");
const lab = ref<string | null>("204");

const labelled = `<EcoSelectButton v-model="block" label="Home room" :options="[
  { label: 'Block A', value: 'a', hint: '9 rooms, 4 unassigned' },
  { label: 'Block B', value: 'b', hint: '12 rooms, all assigned' },
  …
]" first />`;
const grid = `<EcoFieldGrid first>
  <EcoSelectButton v-model="grade" label="Class" :options="classes" first />
  <EcoTextField v-model="teacher" label="Class teacher" first />
</EcoFieldGrid>`;
const bare = `<EcoSelectButton v-model="lab" :options="labs" aria-label="Lab" />`;

const rows = [
	{ name: "v-model", type: "string | number | null", default: "null", description: "The chosen value." },
	{ name: "v-model:open", type: "boolean", default: "false", description: "Whether the menu is open." },
	{ name: "options", type: "EcoOption[]", description: "{ label, value, hint?, count?, disabled? } — the hint is shown beside the label, in the trigger too." },
	{ name: "ariaLabel", type: "string", description: "Trigger name when there is no label." },
	{ name: "separator", type: "string", default: '" · "', description: "Join between label and hint in the trigger." },
	{ name: "placeholder", type: "string", default: '"Choose an option"', description: "Trigger text while nothing is chosen." },
	{ name: "label / required / hint / error / first / disabled", type: "—", description: "Field props; the label sits above, never in the trigger." },
	{ name: "#value / #option", type: "slot", description: "Custom trigger text / option content." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Select button"
		summary="A disclosure button opening a menu, for a choice a native select cannot show."
		:components="['EcoSelectButton']"
	>
		<DemoBlock
			title="With a label"
			description="The count beside the name is the decision. Arrow keys move, Escape closes."
			:code="labelled"
			column
		>
			<div style="max-width: 420px; min-height: 240px">
				<EcoSelectButton v-model="block" label="Home room" :options="blocks" first />
				<p class="caption" style="margin-top: 12px">Value: <code class="doc-code-inline">{{ JSON.stringify(block) }}</code></p>
			</div>
		</DemoBlock>
		<DemoBlock title="Beside a text input, in a two-column field grid" description="It matches input exactly: no seam." :code="grid" column>
			<div style="min-height: 200px">
				<EcoFieldGrid first>
					<EcoSelectButton v-model="grade" label="Class" :options="classes" first />
					<EcoTextField v-model="teacher" label="Class teacher" first />
				</EcoFieldGrid>
			</div>
		</DemoBlock>
		<DemoBlock title="Without a field" :code="bare" column>
			<div style="max-width: 420px; min-height: 190px">
				<EcoSelectButton v-model="lab" :options="labs" aria-label="Lab" />
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
