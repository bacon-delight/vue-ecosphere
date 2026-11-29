<script setup lang="ts">
import { ref } from "vue";
import { EcoSelect } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const regions = [
	{ label: "North America", value: "na" },
	{ label: "South America", value: "sa" },
	{ label: "Europe", value: "eu" },
	{ label: "Asia Pacific", value: "apac" },
];
const owners = [
	{ label: "Kiara Casmer", value: "kiara" },
	{ label: "Priya Nair", value: "priya" },
	{ label: "Alex Jordan", value: "alex" },
];
const sites = [
	{ label: "Amsterdam · 6 bays", value: "ams" },
	{ label: "Dublin · 3 bays", value: "dub" },
	{ label: "Leeds · 5 bays", value: "lds" },
	{ label: "Lisbon · 4 bays", value: "lis" },
	{ label: "Lyon", value: "lyo", disabled: true, hint: "Closed for refit" },
	{ label: "Rotterdam · 8 bays", value: "rtm" },
];
const periods = [
	{ label: "Last 30 days", value: "30d" },
	{ label: "Last 90 days", value: "90d" },
	{ label: "This year", value: "ytd" },
	{ label: "All time", value: "all" },
];
const terms = [
	{ label: "Monthly", value: "monthly" },
	{ label: "Yearly", value: "yearly" },
];

const region = ref<string | null>("na");
const owner = ref<string | null>(null);
const site = ref<string | null>("lis");
const period = ref<string | null>("90d");
const term = ref<string | null>(null);

const closed = `<EcoSelect v-model="region" label="Region" :options="regions" first />`;
const placeholder = `<EcoSelect v-model="owner" label="Owner" required :options="owners"
  placeholder="Choose an owner" hint="The owner gets every reply on this request." first />`;
const open = `<EcoSelect v-model="site" label="Site" :options="[
  { label: 'Amsterdam · 6 bays', value: 'ams' },
  …
  { label: 'Lyon', value: 'lyo', disabled: true, hint: 'Closed for refit' },
  { label: 'Rotterdam · 8 bays', value: 'rtm' },
]" first />`;
const small = `<span id="periodL" class="caption">Period</span>
<EcoSelect v-model="period" size="sm" labelledby="periodL" :options="periods" style="width: 168px" />`;
const disabled = `<EcoSelect :model-value="'team'" label="Plan" disabled
  :options="[{ label: 'Team · 25 seats', value: 'team' }]"
  hint="Only an account owner can change the plan." first />`;
const invalid = `<EcoSelect v-model="term" label="Billing term" required :options="terms"
  placeholder="Choose a term" :error="term ? undefined : 'Choose a billing term to continue.'" first />`;

const rows = [
	{ name: "v-model", type: "string | number | null", default: "null", description: "The chosen option's value." },
	{ name: "v-model:open", type: "boolean", default: "false", description: "Whether the listbox is open." },
	{ name: "options", type: "EcoOption[]", description: "{ label, value, hint?, disabled? } — a disabled option stays listed with a hint saying why." },
	{ name: "placeholder", type: "string", default: '"Choose an option"', description: "Say what to choose (data-placeholder while empty)." },
	{ name: "size", type: '"md" | "sm"', default: '"md"', description: "sm (32px) for toolbars; md inside forms to line up with input." },
	{ name: "labelledby", type: "string", description: "Id of an external label when there is no label prop." },
	{ name: "label / required / hint / error / invalid / first / disabled / id", type: "—", description: "Field props. The error sets aria-invalid on the trigger." },
	{ name: "#value / #option", type: "slot", description: "Custom trigger text / option content." },
	{ name: "Keyboard", type: "—", description: "↑ ↓ Home End move, Enter/Space choose, Escape closes, typing jumps to a match." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Select"
		summary="A single choice from a short list: a combobox trigger opening a listbox under it."
		:components="['EcoSelect']"
	>
		<DemoBlock title="Closed, with a label" :code="closed" column>
			<div style="max-width: 320px; min-height: 240px">
				<EcoSelect v-model="region" label="Region" :options="regions" first />
				<p class="caption" style="margin-top: 12px">Value: <code class="doc-code-inline">{{ JSON.stringify(region) }}</code></p>
			</div>
		</DemoBlock>

		<DemoBlock title="Nothing chosen yet" :code="placeholder" column>
			<div style="max-width: 320px; min-height: 210px">
				<EcoSelect
					v-model="owner"
					label="Owner"
					required
					:options="owners"
					placeholder="Choose an owner"
					hint="The owner gets every reply on this request."
					first
				/>
				<p class="caption" style="margin-top: 12px">Value: <code class="doc-code-inline">{{ JSON.stringify(owner) }}</code></p>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Chosen, highlighted, disabled"
			description="Open it and use the arrow keys: the highlight skips Lyon, which stays listed with its reason."
			:code="open"
			column
		>
			<div style="max-width: 320px; min-height: 330px"><EcoSelect v-model="site" label="Site" :options="sites" first /></div>
		</DemoBlock>

		<DemoBlock title="Small, in a toolbar" :code="small" column>
			<div style="min-height: 190px">
				<div style="display: flex; align-items: center; gap: 10px">
					<span id="doc-period-l" class="caption" style="color: var(--text-secondary)">Period</span>
					<EcoSelect v-model="period" size="sm" labelledby="doc-period-l" :options="periods" style="width: 168px" />
				</div>
			</div>
		</DemoBlock>

		<DemoBlock title="Disabled, with the reason" :code="disabled" column>
			<div style="max-width: 320px">
				<EcoSelect
					model-value="team"
					label="Plan"
					disabled
					:options="[{ label: 'Team · 25 seats', value: 'team' }]"
					hint="Only an account owner can change the plan."
					first
				/>
			</div>
		</DemoBlock>

		<DemoBlock title="Invalid" description="Choose a term to clear the error." :code="invalid" column>
			<div style="max-width: 320px; min-height: 160px">
				<EcoSelect
					v-model="term"
					label="Billing term"
					required
					:options="terms"
					placeholder="Choose a term"
					:error="term ? undefined : 'Choose a billing term to continue.'"
					first
				/>
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
