<script setup lang="ts">
import { ref } from "vue";
import { EcoSwitch } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const assigned = ref(true);
const digest = ref(false);
const compact = ref(true);
const renew = ref(false);
const saving = ref(false);

function save(v: boolean) {
	renew.value = v;
	saving.value = true;
	setTimeout(() => (saving.value = false), 1400);
}

const states = `<EcoSwitch v-model="assigned" label="Email me when a request is assigned" />
<EcoSwitch v-model="digest" label="Send me a weekly digest" />
<EcoSwitch label="Share usage data" disabled />
<EcoSwitch :model-value="true" label="Single sign-on" disabled />`;
const statesReact = `const [assigned, setAssigned] = useState(true);
const [digest, setDigest] = useState(false);

<EcoSwitch checked={assigned} onChange={setAssigned} label="Email me when a request is assigned" />
<EcoSwitch checked={digest} onChange={setDigest} label="Send me a weekly digest" />
<EcoSwitch label="Share usage data" disabled />
<EcoSwitch checked label="Single sign-on" disabled />`;

const hint = `<EcoSwitch v-model="assigned" label="Email me when a request is assigned"
  hint="Sent once per request, never as a digest." />
<EcoSwitch label="Require two-step sign-in" disabled
  hint="Only workspace admins can change this." />`;
const hintReact = `<EcoSwitch checked={assigned} onChange={setAssigned} label="Email me when a request is assigned"
  hint="Sent once per request, never as a digest." />
<EcoSwitch label="Require two-step sign-in" disabled
  hint="Only workspace admins can change this." />`;

const sizes = `<EcoSwitch v-model="compact" label="Compact rows" />
<EcoSwitch v-model="compact" label="Compact rows" size="sm" />`;
const sizesReact = `const [compact, setCompact] = useState(true);

<EcoSwitch checked={compact} onChange={setCompact} label="Compact rows" />
<EcoSwitch checked={compact} onChange={setCompact} label="Compact rows" size="sm" />`;

const loading = `<EcoSwitch :model-value="renew" :loading="saving" label="Renew the plan automatically"
  @update:model-value="save" />`;
const loadingReact = `const [renew, setRenew] = useState(false);
const [saving, setSaving] = useState(false);

function save(v: boolean) {
  setRenew(v);
  setSaving(true);
  persist(v).finally(() => setSaving(false));
}

<EcoSwitch checked={renew} loading={saving} label="Renew the plan automatically"
  onChange={save} />`;

const rows = [
	{ name: "v-model", type: "boolean", default: "false", description: "On state.", react: { name: "checked / onChange", description: "On state (defaultChecked when uncontrolled); onChange receives the boolean." } },
	{ name: "label", type: "string", description: "The thing that is true while it is on, beside the track. Default slot overrides.", react: { description: "The thing that is true while it is on, beside the track. children override." } },
	{ name: "hint", type: "string", description: "Second line (switch__h), wired with aria-describedby. #hint slot.", react: { type: "ReactNode", description: "Second line (switch__h), wired with aria-describedby." } },
	{ name: "disabled", type: "boolean", default: "false", description: "Say why in the hint." },
	{ name: "loading", type: "boolean", default: "false", description: "A save in flight: aria-busy, an indicator in the thumb, and input is ignored." },
	{ name: "size", type: '"md" | "sm"', default: '"md"', description: "sm for dense rows and table cells." },
	{ name: "name", type: "string", description: "Native name; the form posts on (or the value attribute) while it is on." },
	{ name: "id", type: "string", description: "Input id; generated when omitted." },
	{ name: "…attrs", type: "—", description: "aria-label (for a switch with no visible label), value and listeners go to the <input>; class/style to the label.", react: { name: "…rest", description: "aria-label (for a switch with no visible label), value, other input props and the ref go to the <input>; className/style to the label." } },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Switch"
		summary="An on/off setting that takes effect at once: a native checkbox with role=switch, so Space toggles it and it posts with a form."
		:components="['EcoSwitch']"
	>
		<DemoBlock
			title="States"
			description="Use a switch when flipping it applies the change; use a checkbox when the choice waits for Save. The label names what is on; no On/Off word beside it."
			:code="states" :react="statesReact"
			column
		>
			<div class="checkgroup__list">
				<EcoSwitch v-model="assigned" label="Email me when a request is assigned" />
				<EcoSwitch v-model="digest" label="Send me a weekly digest" />
				<EcoSwitch label="Share usage data" disabled />
				<EcoSwitch :model-value="true" label="Single sign-on" disabled />
			</div>
		</DemoBlock>

		<DemoBlock title="With a hint" :code="hint" :react="hintReact" column>
			<div class="checkgroup__list">
				<EcoSwitch v-model="assigned" label="Email me when a request is assigned" hint="Sent once per request, never as a digest." />
				<EcoSwitch label="Require two-step sign-in" disabled hint="Only workspace admins can change this." />
			</div>
		</DemoBlock>

		<DemoBlock title="Sizes" description="The small switch fits dense rows and table cells." :code="sizes" :react="sizesReact" column>
			<div class="checkgroup__list">
				<EcoSwitch v-model="compact" label="Compact rows" />
				<EcoSwitch v-model="compact" label="Compact rows" size="sm" />
			</div>
		</DemoBlock>

		<DemoBlock
			title="Saving"
			description="Set loading while the change saves: the switch shows the new state, marks itself busy and ignores input until the save settles."
			:code="loading" :react="loadingReact"
			column
		>
			<div class="checkgroup__list">
				<EcoSwitch :model-value="renew" :loading="saving" label="Renew the plan automatically" @update:model-value="save" />
			</div>
		</DemoBlock>

		<PropsTable title="EcoSwitch" :rows="rows" />
	</DocPage>
</template>
