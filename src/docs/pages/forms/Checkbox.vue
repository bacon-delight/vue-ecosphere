<script setup lang="ts">
import { computed, ref } from "vue";
import { EcoCheckbox, EcoCheckboxGroup } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const a = ref(false);
const b = ref(true);
const assigned = ref(true);
const columns = ref<string[]>(["request", "owner"]);
const notify = ref<string[]>([]);

const all = computed({
	get: () => columns.value.length === 3,
	set: (v: boolean) => (columns.value = v ? ["request", "owner", "history"] : []),
});
const some = computed(() => columns.value.length > 0 && columns.value.length < 3);

const colOptions = [
	{ label: "Request", value: "request" },
	{ label: "Owner", value: "owner" },
	{ label: "Status history", value: "history" },
];
const notifyOptions = [
	{ label: "Email", value: "email" },
	{ label: "SMS", value: "sms" },
	{ label: "In the app", value: "app" },
];

const states = `<EcoCheckbox v-model="a" label="Unchecked" />
<EcoCheckbox v-model="b" label="Checked" />
<EcoCheckbox v-model="all" :indeterminate="some" label="Indeterminate: some rows chosen" />
<EcoCheckbox label="Disabled" disabled />
<EcoCheckbox :model-value="true" label="Checked and disabled" disabled />`;

const hint = `<EcoCheckbox v-model="assigned" label="Email me when a request is assigned"
  hint="Sent once per request, never as a digest." />
<EcoCheckbox label="Send a weekly summary to the team" disabled
  hint="Only workspace admins can turn this on." />`;

const group = `<EcoCheckboxGroup v-model="columns" label="Columns to export" :options="[
  { label: 'Request', value: 'request' },
  { label: 'Owner', value: 'owner' },
  { label: 'Status history', value: 'history' },
]" />`;

const invalid = `<EcoCheckboxGroup v-model="notify" label="Notify by" required row
  :options="notifyOptions"
  :error="notify.length ? undefined : 'Choose at least one way to be notified.'" />`;

const rows = [
	{ name: "v-model", type: "boolean", default: "false", description: "Checked state." },
	{ name: "label", type: "string", description: "The thing that becomes true when checked. Default slot overrides." },
	{ name: "hint", type: "string", description: "Second line (checkbox__h), wired with aria-describedby." },
	{ name: "indeterminate", type: "boolean", default: "false", description: "Set as a property on the input, for a partly checked parent." },
	{ name: "disabled", type: "boolean", default: "false", description: "Say why in the hint." },
	{ name: "invalid", type: "boolean", default: "false", description: "aria-invalid on the box." },
	{ name: "value / name", type: "string", description: "Native form attributes." },
];
const groupRows = [
	{ name: "v-model", type: "(string | number)[]", default: "[]", description: "The checked values." },
	{ name: "options", type: "EcoOption[]", description: "{ label, value, hint?, disabled? }" },
	{ name: "label / required", type: "—", description: "The legend (field__l) and its req mark." },
	{ name: "row", type: "boolean", default: "false", description: "Short options side by side (checkgroup--row)." },
	{ name: "hint / error", type: "string", description: "One line under the group; the error marks every box invalid." },
	{ name: "disabled / name", type: "—", description: "Applied to every box." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Checkbox"
		summary="A labelled on/off choice, with an optional hint, and checkgroup for a set of related choices under one legend."
		:components="['EcoCheckbox', 'EcoCheckboxGroup']"
	>
		<DemoBlock title="States" description="The indeterminate box follows the group below." :code="states" column>
			<div class="checkgroup__list">
				<EcoCheckbox v-model="a" label="Unchecked" />
				<EcoCheckbox v-model="b" label="Checked" />
				<EcoCheckbox v-model="all" :indeterminate="some" label="Indeterminate: some rows chosen" />
				<EcoCheckbox label="Disabled" disabled />
				<EcoCheckbox :model-value="true" label="Checked and disabled" disabled />
			</div>
		</DemoBlock>

		<DemoBlock title="With a hint" :code="hint" column>
			<div class="checkgroup__list">
				<EcoCheckbox v-model="assigned" label="Email me when a request is assigned" hint="Sent once per request, never as a digest." />
				<EcoCheckbox label="Send a weekly summary to the team" disabled hint="Only workspace admins can turn this on." />
			</div>
		</DemoBlock>

		<DemoBlock title="Group" :code="group" column>
			<EcoCheckboxGroup v-model="columns" label="Columns to export" :options="colOptions" />
			<p class="caption">Value: <code class="doc-code-inline">{{ JSON.stringify(columns) }}</code></p>
		</DemoBlock>

		<DemoBlock
			title="Group in a row, invalid"
			description="One message for the group, not one per box. Check any option to clear it."
			:code="invalid"
			column
		>
			<EcoCheckboxGroup
				v-model="notify"
				label="Notify by"
				required
				row
				:options="notifyOptions"
				:error="notify.length ? undefined : 'Choose at least one way to be notified.'"
			/>
			<p class="caption">Value: <code class="doc-code-inline">{{ JSON.stringify(notify) }}</code></p>
		</DemoBlock>

		<PropsTable title="EcoCheckbox" :rows="rows" />
		<PropsTable title="EcoCheckboxGroup" :rows="groupRows" />
	</DocPage>
</template>
