<script setup lang="ts">
import { ref } from "vue";
import { EcoTextField, EcoField, EcoFieldGrid } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const email = ref("");
const name = ref("Kiara Casmer");
const title = ref("");
const company = ref("");
const handle = ref("h.cole@example");
const own = ref("Northwind");
const password = ref("correct horse battery");
const hasDomain = (v: string) => /@[^@\s]+\.[a-z]{2,}$/i.test(v);

const field = `<EcoTextField v-model="email" label="Email" required type="email"
  placeholder="john@example.com" autocomplete="off" first />`;
const fieldReact = `const [email, setEmail] = useState("");

<EcoTextField value={email} onChange={setEmail} label="Email" required type="email"
  placeholder="john@example.com" autoComplete="off" first />`;

const filled = `<EcoTextField v-model="name" label="Name" first />`;
const filledReact = `const [name, setName] = useState("Kiara Casmer");

<EcoTextField value={name} onChange={setName} label="Name" first />`;

const grid = `<EcoFieldGrid first>
  <EcoTextField v-model="title" label="Title" required placeholder="Engineer" />
  <EcoTextField v-model="company" label="Company" required placeholder="Northwind" />
</EcoFieldGrid>`;
const gridReact = `const [title, setTitle] = useState("");
const [company, setCompany] = useState("");

<EcoFieldGrid first>
  <EcoTextField value={title} onChange={setTitle} label="Title" required placeholder="Engineer" />
  <EcoTextField value={company} onChange={setCompany} label="Company" required placeholder="Northwind" />
</EcoFieldGrid>`;

const help = `<EcoTextField v-model="handle" label="Email" icon="mail-line"
  hint="The address every notification goes to."
  :error="/@[^@\\s]+\\.[a-z]{2,}$/i.test(handle) ? undefined : 'That address is missing a domain, like .com.'" first />`;
const helpReact = `const [handle, setHandle] = useState("h.cole@example");

<EcoTextField value={handle} onChange={setHandle} label="Email" icon="mail-line"
  hint="The address every notification goes to."
  error={/@[^@\\s]+\\.[a-z]{2,}$/i.test(handle) ? undefined : "That address is missing a domain, like .com."} first />`;

const reveal = `<EcoTextField v-model="password" label="Password" type="password" reveal
  autocomplete="current-password" first />`;
const revealReact = `const [password, setPassword] = useState("");

<EcoTextField value={password} onChange={setPassword} label="Password" type="password" reveal
  autoComplete="current-password" first />`;

const custom = `<EcoField label="Workspace" for="ws" hint="Shown in the sidebar." first>
  <input id="ws" v-model="own" class="input" />
</EcoField>`;
const customReact = `const [own, setOwn] = useState("Northwind");

<EcoField label="Workspace" htmlFor="ws" hint="Shown in the sidebar." first>
  <input id="ws" className="input" value={own} onChange={(e) => setOwn(e.target.value)} />
</EcoField>`;

const rows = [
	{ name: "v-model", type: "string", default: '""', description: "The input's value." },
	{ name: "label", type: "string", description: "Field label (field__l), wired to the input with for/id." },
	{ name: "required", type: "boolean", default: "false", description: "Adds the req mark after the label." },
	{ name: "hint", type: "string", description: "One line of help: the format or the range." },
	{ name: "error", type: "string", description: "Replaces the hint and sets aria-invalid. Never stack the two." },
	{ name: "invalid", type: "boolean", default: "false", description: "Invalid without a message." },
	{ name: "type", type: '"text" | "email" | "password" | "tel" | "url" | "search" | "number"', default: '"text"', description: "Native input type." },
	{ name: "placeholder", type: "string", description: "An example value, never the label." },
	{ name: "icon", type: "string", description: "Leading glyph inside the box (ifield + ifield__ico). Inert." },
	{ name: "iconEnd", type: "string", description: "Trailing glyph inside the box (ifield--end). Ignored while reveal shows its button." },
	{ name: "reveal", type: "boolean", default: "false", description: 'With type="password": an eye button at the end of the box shows and hides the value (aria-pressed while shown).' },
	{ name: "showLabel / hideLabel", type: "string", default: '"Show password" / "Hide password"', description: "Accessible name of the reveal button while the value is hidden / shown." },
	{ name: "first", type: "boolean", default: "false", description: "First field in its container: drops the top margin (field--first)." },
	{ name: "disabled / readonly", type: "boolean", default: "false", description: "Pair disabled with a hint that says why.", react: { name: "disabled / readOnly" } },
	{ name: "id", type: "string", description: "Input id; generated when omitted." },
	{ name: "…attrs", type: "—", description: "name, autocomplete, inputmode and listeners go to the <input>; class/style to the field.", react: { name: "…rest", description: "name, autoComplete, inputMode, other input props and the ref go to the <input>; className/style to the field." } },
];

const gridRows = [
	{ name: "first", type: "boolean", default: "false", description: "First thing in its container: drops the top margin (fgrid--first)." },
	{ name: "default slot", type: "—", description: "Two fields; their own top margins are dropped inside the grid.", react: { name: "children" } },
];

const fieldRows = [
	{ name: "label / required / hint / error / first", type: "—", description: "As on EcoTextField." },
	{ name: "for", type: "string", description: "Id of your control: renders a <label for>. Without it the label is a <span>.", react: { name: "htmlFor" } },
	{ name: "labelId / describedId", type: "string", description: "Ids for aria-labelledby and aria-describedby on your control." },
	{ name: "slots", type: "default · label · hint · error · foot · after", description: "The control goes in the default slot; foot replaces the hint/error line.", react: { name: "children / label / hint / error / foot / after", type: "ReactNode", description: "The control goes in children; label, hint and error take nodes; foot replaces the hint/error line; after renders below it." } },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Text field"
		summary="Labelled inputs with required marks, one line of help, and the two-up field grid."
		:components="['EcoTextField', 'EcoField', 'EcoFieldGrid']"
	>
		<DemoBlock title="Field" description="A label, a required mark and an example placeholder." :code="field" :react="fieldReact" column>
			<div style="max-width: 360px">
				<EcoTextField v-model="email" label="Email" required type="email" placeholder="john@example.com" autocomplete="off" first />
			</div>
			<p class="caption">Value: <code class="doc-code-inline">{{ JSON.stringify(email) }}</code></p>
		</DemoBlock>

		<DemoBlock title="Filled" :code="filled" :react="filledReact" column>
			<div style="max-width: 360px"><EcoTextField v-model="name" label="Name" first /></div>
			<p class="caption">Value: <code class="doc-code-inline">{{ JSON.stringify(name) }}</code></p>
		</DemoBlock>

		<DemoBlock title="Grid" description="fgrid puts two fields side by side." :code="grid" :react="gridReact" column>
			<EcoFieldGrid first>
				<EcoTextField v-model="title" label="Title" required placeholder="Engineer" />
				<EcoTextField v-model="company" label="Company" required placeholder="Northwind" />
			</EcoFieldGrid>
		</DemoBlock>

		<DemoBlock
			title="Hint and error"
			description="One line of help. The error replaces the hint while the value is wrong — add a domain to see the hint come back."
			:code="help" :react="helpReact"
			column
		>
			<div style="max-width: 360px">
				<EcoTextField
					v-model="handle"
					label="Email"
					icon="mail-line"
					hint="The address every notification goes to."
					:error="hasDomain(handle) ? undefined : 'That address is missing a domain, like .com.'"
					first
				/>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Password with reveal"
			description="The eye button swaps the input between password and text; the end of the box is its, so iconEnd is ignored."
			:code="reveal" :react="revealReact"
			column
		>
			<div style="max-width: 360px">
				<EcoTextField v-model="password" label="Password" type="password" reveal autocomplete="current-password" first />
			</div>
		</DemoBlock>

		<DemoBlock title="Your own control in a field" description="EcoField wraps any control with the label and help line." :code="custom" :react="customReact" column>
			<div style="max-width: 360px">
				<EcoField label="Workspace" for="ws-demo" hint="Shown in the sidebar." first>
					<input id="ws-demo" v-model="own" class="input" />
				</EcoField>
			</div>
		</DemoBlock>

		<PropsTable title="EcoTextField" :rows="rows" />
		<PropsTable title="EcoField" :rows="fieldRows" />
		<PropsTable title="EcoFieldGrid" :rows="gridRows" />
	</DocPage>
</template>
