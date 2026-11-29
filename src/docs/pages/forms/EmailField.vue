<script setup lang="ts">
import { ref } from "vue";
import { EcoEmailField } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const work = ref("");
const filled = ref("kiara.casmer@northwind.example");
const bounced = ref("h.cole@example");
const valid = ref<boolean | null>(null);

const basic = `<EcoEmailField v-model="work" label="Email" required placeholder="you@company.com"
  @validate="(ok) => (valid = ok)" first />`;
const hint = `<EcoEmailField v-model="filled" label="Email" hint="The address every notification goes to." first />`;
const bouncedCode = `<EcoEmailField v-model="bounced" label="Email" first />
<!-- validates on blur: "That address is missing a domain, like .com." -->`;
const readonly = `<EcoEmailField model-value="kiara.casmer@northwind.example" label="Sign-in email"
  disabled hint="Ask an owner to change the sign-in address." first />`;

const rows = [
	{ name: "v-model", type: "string", default: '""', description: "The address." },
	{ name: "validate", type: "boolean", default: "true", description: "Check on blur and say what is missing. Never while typing." },
	{ name: "error", type: "string", description: "Your own error (e.g. a bounce); wins over the built-in check." },
	{ name: "label / required / hint / invalid / first / disabled / readonly / placeholder / id", type: "—", description: "As on EcoTextField." },
	{ name: "@validate", type: "(valid: boolean) => void", description: "After each blur check." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Email field"
		summary="An email field with the mail glyph and its validation states."
		:components="['EcoEmailField']"
	>
		<DemoBlock title="Email" description="Type an address and leave the field: it validates on blur." :code="basic" column>
			<div style="max-width: 360px">
				<EcoEmailField v-model="work" label="Email" required placeholder="you@company.com" first @validate="(ok: boolean) => (valid = ok)" />
			</div>
			<p class="caption">Valid on last blur: <code class="doc-code-inline">{{ valid ?? "—" }}</code></p>
		</DemoBlock>
		<DemoBlock title="Filled" :code="hint" column>
			<div style="max-width: 360px">
				<EcoEmailField v-model="filled" label="Email" hint="The address every notification goes to." first />
			</div>
		</DemoBlock>
		<DemoBlock title="Bounced" description="Focus the field and leave it to see the error; fix the domain to clear it." :code="bouncedCode" column>
			<div style="max-width: 360px"><EcoEmailField v-model="bounced" label="Email" first /></div>
		</DemoBlock>
		<DemoBlock title="Read-only" description="A blocked control is always paired with the reason." :code="readonly" column>
			<div style="max-width: 360px">
				<EcoEmailField
					model-value="kiara.casmer@northwind.example"
					label="Sign-in email"
					disabled
					hint="Ask an owner to change the sign-in address."
					first
				/>
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
