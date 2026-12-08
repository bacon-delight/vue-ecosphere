<script setup lang="ts">
import { computed, ref } from "vue";
import { EcoButton, EcoCheckbox, EcoDialog } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const pickerOpen = ref(false);
const query = ref("");
const picked = ref<string | null>(null);
const added = ref<string | null>(null);
const destinations = [
	{ i: "PC", n: "Primary cluster", h: "eu-west-1 · 4 nodes" },
	{ i: "AW", n: "Analytics warehouse", h: "Read replica · nightly" },
	{ i: "CS", n: "Cold storage", h: "Object store · 90-day retention" },
];
const shown = computed(() => destinations.filter((d) => d.n.toLowerCase().includes(query.value.trim().toLowerCase())));
function addDestination() {
	added.value = picked.value;
	pickerOpen.value = false;
}

const delOpen = ref(false);
const deleted = ref(false);

const rotOpen = ref(false);
const rotating = ref(false);
function rotate() {
	rotating.value = true;
	setTimeout(() => {
		rotating.value = false;
		rotOpen.value = false;
	}, 1800);
}

const gateOpen = ref(false);
const gateAgreed = ref(false);

const wideOpen = ref(false);
const sections = ref(["A", "B", "C"]);
function toggleSection(s: string) {
	sections.value = sections.value.includes(s) ? sections.value.filter((x) => x !== s) : [...sections.value, s].sort();
}

const pickerCode = `<EcoButton variant="primary" icon="add-line" @click="open = true">Add a destination</EcoButton>

<EcoDialog v-model:open="open" title="Add a destination"
  subtitle="Pick one of the destinations already configured, or register a new one."
  note="* Required" confirm-label="Add destination" :confirm-disabled="!picked" @confirm="add">
  <div class="dlg__find">
    <i class="ri-search-line" aria-hidden="true"></i>
    <input class="input" type="text" placeholder="Filter destinations…" aria-label="Filter destinations" />
  </div>
  <button class="dlg__opt" type="button">
    <span class="avatar avatar--sm" aria-hidden="true">PC</span>
    <span class="dlg__opt-b"><span class="dlg__opt-n">Primary cluster</span><span class="dlg__opt-h">eu-west-1 · 4 nodes</span></span>
  </button>
  …
</EcoDialog>`;
const pickerCodeReact = `const [open, setOpen] = useState(false);
const [picked, setPicked] = useState<string | null>(null);

<EcoButton variant="primary" icon="add-line" onClick={() => setOpen(true)}>Add a destination</EcoButton>

<EcoDialog open={open} onOpenChange={setOpen} title="Add a destination"
  subtitle="Pick one of the destinations already configured, or register a new one."
  note="* Required" confirmLabel="Add destination" confirmDisabled={!picked} onConfirm={add}>
  <div className="dlg__find">
    <i className="ri-search-line" aria-hidden="true"></i>
    <input className="input" type="text" placeholder="Filter destinations…" aria-label="Filter destinations" />
  </div>
  <button className="dlg__opt" type="button">
    <span className="avatar avatar--sm" aria-hidden="true">PC</span>
    <span className="dlg__opt-b"><span className="dlg__opt-n">Primary cluster</span><span className="dlg__opt-h">eu-west-1 · 4 nodes</span></span>
  </button>
  …
</EcoDialog>`;

const delCode = `<EcoDialog v-model:open="open" danger title="Delete “Cold storage”?"
  subtitle="Everything routed here stops on save. Ninety days of retained objects are deleted with it, and this cannot be undone."
  confirm-label="Delete destination" @confirm="remove" />`;
const delCodeReact = `<EcoDialog open={open} onOpenChange={setOpen} danger title="Delete “Cold storage”?"
  subtitle="Everything routed here stops on save. Ninety days of retained objects are deleted with it, and this cannot be undone."
  confirmLabel="Delete destination" onConfirm={remove} />`;

const loadingCode = `<EcoDialog v-model:open="open" title="Rotate the API key?"
  subtitle="Services using the current key keep working for 24 hours, then need the new one."
  confirm-label="Rotate key" :confirm-loading="rotating" @confirm="rotate" />

<script setup lang="ts">
const rotating = ref(false);
async function rotate() {
  rotating.value = true;
  try {
    await api.rotateKey();
    open.value = false;
  } finally {
    rotating.value = false;
  }
}
<` + `/script>`;
const loadingCodeReact = `const [open, setOpen] = useState(false);
const [rotating, setRotating] = useState(false);

async function rotate() {
  setRotating(true);
  try {
    await api.rotateKey();
    setOpen(false);
  } finally {
    setRotating(false);
  }
}

<EcoDialog open={open} onOpenChange={setOpen} title="Rotate the API key?"
  subtitle="Services using the current key keep working for 24 hours, then need the new one."
  confirmLabel="Rotate key" confirmLoading={rotating} onConfirm={rotate} />`;

const wideCode = `<EcoDialog v-model:open="open" wide title="New class"
  subtitle="A class is a grade level. Its sections are created with it, and each one gets a register the moment it has a teacher and a room.">
  <div class="fgrid">…</div>
  <div class="dlgrow">…</div>
  <template #footer="{ cancel }">
    <p class="dlg__note">Registers open once a section has both a teacher and a room.</p>
    <span class="sp"></span>
    <EcoButton variant="tertiary" size="sm" @click="cancel">Cancel</EcoButton>
    <EcoButton variant="primary" size="sm" @click="create">Create class</EcoButton>
  </template>
</EcoDialog>`;
const wideCodeReact = `<EcoDialog open={open} onOpenChange={setOpen} wide title="New class"
  subtitle="A class is a grade level. Its sections are created with it, and each one gets a register the moment it has a teacher and a room."
  renderFooter={({ cancel }) => (
    <>
      <p className="dlg__note">Registers open once a section has both a teacher and a room.</p>
      <span className="sp"></span>
      <EcoButton variant="tertiary" size="sm" onClick={cancel}>Cancel</EcoButton>
      <EcoButton variant="primary" size="sm" onClick={create}>Create class</EcoButton>
    </>
  )}>
  <div className="fgrid">…</div>
  <div className="dlgrow">…</div>
</EcoDialog>`;

const gateCode = `<EcoDialog v-model:open="open" :closable="false" title="Before you continue"
  subtitle="We keep a record of your choice. You can change the optional ones later in Privacy settings.">
  <EcoCheckbox v-model="agreed">I have read and agree to the Terms of service</EcoCheckbox>
  <template #footer>
    <EcoButton variant="primary" size="sm" :disabled="!agreed" @click="accept">Continue</EcoButton>
  </template>
</EcoDialog>`;
const gateCodeReact = `const [agreed, setAgreed] = useState(false);

<EcoDialog open={open} onOpenChange={setOpen} closable={false} title="Before you continue"
  subtitle="We keep a record of your choice. You can change the optional ones later in Privacy settings."
  footer={<EcoButton variant="primary" size="sm" disabled={!agreed} onClick={accept}>Continue</EcoButton>}>
  <EcoCheckbox checked={agreed} onChange={setAgreed}>I have read and agree to the Terms of service</EcoCheckbox>
</EcoDialog>`;

const rows = [
	{ name: "v-model:open", type: "boolean", default: "false", description: "Shows dlg and dlgscrim (teleported to body). Escape, the × and the scrim close it; focus is trapped and returns to the opener; body scroll locks.", react: { description: "Shows dlg and dlgscrim (portalled to body). Escape, the × and the scrim close it; focus is trapped and returns to the opener; body scroll locks. Or defaultOpen, uncontrolled." } },
	{ name: "title", type: "string", description: "dlg__t; labels the dialog (#title slot).", react: { type: "ReactNode", description: "dlg__t; labels the dialog. Text, or a node." } },
	{ name: "subtitle", type: "string", description: "dlg__s: what it is for — or, when destructive, what is lost and that it cannot be undone.", react: { type: "ReactNode" } },
	{ name: "confirmLabel", type: "string", description: "The commit button, last in the footer. Name the consequence, never “OK”. Omit for no default footer." },
	{ name: "cancelLabel", type: "string", default: '"Cancel"', description: "Tertiary button before the commit." },
	{ name: "danger", type: "boolean", default: "false", description: "Commit becomes btn--danger, the only filled button." },
	{ name: "wide", type: "boolean", default: "false", description: "dlg--wide (720px) for a two-column form." },
	{ name: "note", type: "string", description: "Left footer note (dlg__n). Without it the footer is dlg__f--end.", react: { type: "ReactNode" } },
	{ name: "confirmDisabled", type: "boolean", default: "false", description: "Disable the commit until the dialog is complete." },
	{ name: "confirmLoading", type: "boolean", default: "false", description: "The commit is running: the commit button shows loading, Cancel and × are disabled, and Escape and the scrim do nothing. Close it yourself on success; clear it on failure." },
	{ name: "dismissible", type: "boolean", default: "true", description: "Close on a scrim click." },
	{ name: "closable", type: "boolean", default: "true", description: "Offer the × and close on Escape and the scrim. False for a dialog that must be answered: only the footer's buttons close it." },
	{ name: "alert", type: "boolean", default: "false", description: "An interruption that asks for a decision, like a confirmation: role=\"alertdialog\". The subtitle describes every dialog (aria-describedby), so it is read with the title." },
	{ name: "#default / #footer", type: "slot", description: "Body (dlg__body) and a replacement footer ({ close, cancel }).", react: { type: "ReactNode / (scope: { close, cancel }) => ReactNode", description: "Body (dlg__body) and a replacement footer." } },
	{ name: "@confirm / @cancel / @close", type: "() => void", description: "Commit clicked; Cancel clicked; closed by any route." },
];
</script>

<template>
	<DocPage
		group="Feedback & overlays"
		title="Dialog"
		summary="The centred modal: a title with one line of what it is for, a scrolling body, and a footer whose last button commits."
		:components="['EcoDialog']"
	>
		<DemoBlock title="Picker" description="Open it, filter the list, pick one. Tab stays inside; Escape closes." :code="pickerCode" :react="pickerCodeReact">
			<EcoButton variant="primary" icon="add-line" @click="(pickerOpen = true), (picked = null), (query = '')">Add a destination</EcoButton>
			<p v-if="added" class="caption" style="margin: 0; color: var(--text-secondary)">Added {{ added }}.</p>
			<EcoDialog
				v-model:open="pickerOpen"
				title="Add a destination"
				subtitle="Pick one of the destinations already configured, or register a new one."
				note="Required"
				confirm-label="Add destination"
				:confirm-disabled="!picked"
				@confirm="addDestination"
			>
				<template #note><i class="req" aria-hidden="true">*</i> Required</template>
				<div class="dlg__find">
					<i class="ri-search-line" aria-hidden="true"></i>
					<input v-model="query" class="input" type="text" autocomplete="off" placeholder="Filter destinations…" aria-label="Filter destinations" />
				</div>
				<button
					v-for="d in shown"
					:key="d.n"
					class="dlg__opt"
					type="button"
					:aria-pressed="picked === d.n ? 'true' : 'false'"
					@click="picked = d.n"
				>
					<span class="avatar avatar--sm" aria-hidden="true">{{ d.i }}</span>
					<span class="dlg__opt-b"><span class="dlg__opt-n">{{ d.n }}</span><span class="dlg__opt-h">{{ d.h }}</span></span>
					<i v-if="picked === d.n" class="ri-check-line" style="margin-left: auto; color: var(--text-accent)" aria-hidden="true"></i>
				</button>
				<button class="dlg__new" type="button">
					<span class="dlg__new-i" aria-hidden="true"><i class="ri-add-line"></i></span>
					<span
						><span class="dlg__new-t">Register a new destination</span>
						<span class="dlg__new-h">You will need its host and credentials</span></span
					>
				</button>
			</EcoDialog>
		</DemoBlock>

		<DemoBlock
			title="Destructive"
			description="No body: a confirmation only has to say what is lost and name the action."
			:code="delCode"
			:react="delCodeReact"
		>
			<EcoButton variant="danger" icon="delete-bin-line" :disabled="deleted" @click="delOpen = true">Delete destination</EcoButton>
			<EcoButton v-if="deleted" variant="tertiary" size="sm" @click="deleted = false">Restore demo</EcoButton>
			<EcoDialog
				v-model:open="delOpen"
				danger
				title="Delete “Cold storage”?"
				subtitle="Everything routed here stops on save. Ninety days of retained objects are deleted with it, and this cannot be undone."
				confirm-label="Delete destination"
				@confirm="(deleted = true), (delOpen = false)"
			/>
		</DemoBlock>

		<DemoBlock
			title="Loading"
			description="confirm-loading while the commit runs: the button shows its spinner and the dialog holds until you close it. For a plain yes-or-no question, useConfirm does this for you."
			:code="loadingCode"
			:react="loadingCodeReact"
		>
			<EcoButton icon="key-2-line" @click="rotOpen = true">Rotate API key</EcoButton>
			<EcoDialog
				v-model:open="rotOpen"
				title="Rotate the API key?"
				subtitle="Services using the current key keep working for 24 hours, then need the new one."
				confirm-label="Rotate key"
				:confirm-loading="rotating"
				@confirm="rotate"
			/>
		</DemoBlock>

		<DemoBlock
			title="Must be answered"
			description="closable false: no ×, and Escape and the scrim do nothing. Keep it for a step the app cannot continue without, and give the footer the one way on."
			:code="gateCode" :react="gateCodeReact"
		>
			<EcoButton @click="(gateOpen = true), (gateAgreed = false)">Show the consent step</EcoButton>
			<EcoDialog
				v-model:open="gateOpen"
				:closable="false"
				title="Before you continue"
				subtitle="We keep a record of your choice. You can change the optional ones later in Privacy settings."
			>
				<EcoCheckbox v-model="gateAgreed">I have read and agree to the Terms of service</EcoCheckbox>
				<template #footer>
					<EcoButton variant="primary" size="sm" :disabled="!gateAgreed" @click="gateOpen = false">Continue</EcoButton>
				</template>
			</EcoDialog>
		</DemoBlock>

		<DemoBlock title="Wide, with a list of sub-records" description="dlg--wide for a two-column form; dlgrow for the sub-records." :code="wideCode" :react="wideCodeReact">
			<EcoButton variant="primary" icon="add-line" @click="wideOpen = true">New class</EcoButton>
			<EcoDialog
				v-model:open="wideOpen"
				wide
				title="New class"
				subtitle="A class is a grade level. Its sections are created with it, and each one gets a register the moment it has a teacher and a room."
			>
				<div class="fgrid" style="margin-top: 0">
					<span class="field field--first"><span class="field__l">Grade</span><input class="input" value="Grade 6" aria-label="Grade" /></span>
					<span class="field field--first"
						><span class="field__l">Home block</span
						><button class="selbtn" type="button" aria-expanded="false">
							<span>Block A · 9 rooms</span><svg class="selbtn__c" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button
					></span>
				</div>
				<span class="field"
					><span class="field__l">Sections</span>
					<div class="pills">
						<button v-for="s in ['A', 'B', 'C', 'D']" :key="s" class="pill" :class="{ on: sections.includes(s) }" type="button" @click="toggleSection(s)">
							{{ s }}
						</button>
						<button class="pill pill--add" type="button">Stream instead</button>
					</div></span
				>
				<span class="field"
					><span class="field__l">Already created</span>
					<div class="dlgrow">
						<span class="dlgrow__b"><span class="dlgrow__n">Grade 6 · A</span><span class="dlgrow__h">R. Menon · 9B-Home · 38 students</span></span
						><span class="badge badge--success"><span class="badge__dot"></span>Ready</span>
					</div>
					<div class="dlgrow">
						<span class="dlgrow__b"><span class="dlgrow__n">Grade 6 · B</span><span class="dlgrow__h">P. Nair · 9C-Home · 41 students</span></span
						><span class="badge badge--success"><span class="badge__dot"></span>Ready</span>
					</div>
					<div class="dlgrow">
						<span class="dlgrow__b"><span class="dlgrow__n">Grade 6 · C</span><span class="dlgrow__h">No class teacher yet</span></span
						><span class="badge badge--warning"><span class="badge__dot"></span>Unmapped</span>
					</div></span
				>
				<template #footer="{ cancel }">
					<p class="dlg__note">Registers open once a section has both a teacher and a room.</p>
					<span class="sp"></span>
					<EcoButton variant="tertiary" size="sm" @click="cancel">Cancel</EcoButton>
					<EcoButton variant="primary" size="sm" @click="wideOpen = false">Create class</EcoButton>
				</template>
			</EcoDialog>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
