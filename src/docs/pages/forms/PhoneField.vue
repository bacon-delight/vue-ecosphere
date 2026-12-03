<script setup lang="ts">
import { computed, ref } from "vue";
import { EcoPhoneField } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const codes = [
	{ code: "+1", label: "United States" },
	{ code: "+44", label: "United Kingdom" },
	{ code: "+91", label: "India" },
	{ code: "+353", label: "Ireland" },
	{ code: "+31", label: "Netherlands" },
];

const mobile = ref("98765 43210");
const mobileCode = ref("+91");
const work = ref("");
const local = ref("");
const workCode = ref("+1");
const uk = ref("7700 90");
const ukCode = ref("+44");
const ukError = computed(() =>
	uk.value.replace(/\D/g, "").length === 10 ? undefined : "A UK mobile has ten digits after the dial code.",
);

const basic = `<EcoPhoneField v-model="mobile" v-model:code="mobileCode" :codes="codes"
  label="Mobile" hint="We only use it for delivery alerts." first />`;
const basicReact = `const [mobile, setMobile] = useState("98765 43210");
const [mobileCode, setMobileCode] = useState("+91");

<EcoPhoneField value={mobile} onChange={setMobile} code={mobileCode} onCodeChange={setMobileCode}
  codes={codes} label="Mobile" hint="We only use it for delivery alerts." first />`;
const empty = `<EcoPhoneField v-model="work" v-model:code="workCode" :codes="codes"
  label="Work phone" placeholder="(555) 000-0000" first />`;
const emptyReact = `const [work, setWork] = useState("");
const [workCode, setWorkCode] = useState("+1");

<EcoPhoneField value={work} onChange={setWork} code={workCode} onCodeChange={setWorkCode}
  codes={codes} label="Work phone" placeholder="(555) 000-0000" first />`;
const invalid = `<EcoPhoneField v-model="uk" v-model:code="ukCode" :codes="codes" label="Mobile"
  :error="uk.replace(/\\D/g, '').length === 10 ? undefined : 'A UK mobile has ten digits after the dial code.'" first />`;
const invalidReact = `<EcoPhoneField value={uk} onChange={setUk} code={ukCode} onCodeChange={setUkCode} codes={codes} label="Mobile"
  error={uk.replace(/\\D/g, "").length === 10 ? undefined : "A UK mobile has ten digits after the dial code."} first />`;
const fixed = `<EcoPhoneField v-model="local" code="+91" label="Mobile"
  hint="Numbers in India only." first />`;
const fixedReact = `<EcoPhoneField value={local} onChange={setLocal} code="+91" label="Mobile"
  hint="Numbers in India only." first />`;
const disabled = `<EcoPhoneField model-value="98765 43210" code="+91" label="Mobile" disabled
  hint="Verified numbers are changed from account settings." first />`;
const disabledReact = `<EcoPhoneField value="98765 43210" code="+91" label="Mobile" disabled
  hint="Verified numbers are changed from account settings." first />`;

const rows = [
	{ name: "v-model", type: "string", default: '""', description: "The number, kept as typed." },
	{ name: "v-model:code", type: "string", default: '"+1"', description: "The dial code. Default it from the account's country.", react: { description: "The dial code (defaultCode when uncontrolled). Default it from the account's country." } },
	{ name: "codes", type: "{ code: string; label?: string }[]", default: "[]", description: "Dial codes in the menu. Empty: the code is plain text, not a button, and describes the number." },
	{ name: "error", type: "string", description: "Turns the whole phonefield; say what a valid number looks like there." },
	{ name: "label / required / hint / invalid / first / disabled / placeholder / id", type: "—", description: "Field props.", react: { description: "Field props. The ref goes to the number input." } },
	{ name: "numberLabel", type: "string", default: '"Phone number"', description: "Accessible name of the number when there is no label." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Phone field"
		summary="A dial code and a number in one box: one border, one focus ring."
		:components="['EcoPhoneField']"
	>
		<DemoBlock title="Phone" description="Open the dial code with a click or ArrowDown; Escape closes it." :code="basic" :react="basicReact" column>
			<div style="max-width: 360px; min-height: 280px">
				<EcoPhoneField v-model="mobile" v-model:code="mobileCode" :codes="codes" label="Mobile" hint="We only use it for delivery alerts." first />
				<p class="caption" style="margin-top: 12px">Value: <code class="doc-code-inline">{{ mobileCode }} {{ mobile }}</code></p>
			</div>
		</DemoBlock>
		<DemoBlock title="Empty" :code="empty" :react="emptyReact" column>
			<div style="max-width: 360px">
				<EcoPhoneField v-model="work" v-model:code="workCode" :codes="codes" label="Work phone" placeholder="(555) 000-0000" first />
			</div>
		</DemoBlock>
		<DemoBlock title="Not a number" description="Type the missing digits to clear the error." :code="invalid" :react="invalidReact" column>
			<div style="max-width: 360px">
				<EcoPhoneField v-model="uk" v-model:code="ukCode" :codes="codes" label="Mobile" :error="ukError" first />
			</div>
		</DemoBlock>
		<DemoBlock
			title="Fixed dial code"
			description="Without codes the dial code is text: nothing to tab to or click, and it is read with the number."
			:code="fixed" :react="fixedReact"
			column
		>
			<div style="max-width: 360px">
				<EcoPhoneField v-model="local" code="+91" label="Mobile" hint="Numbers in India only." first />
			</div>
		</DemoBlock>
		<DemoBlock title="Disabled" :code="disabled" :react="disabledReact" column>
			<div style="max-width: 360px">
				<EcoPhoneField
					model-value="98765 43210"
					code="+91"
					label="Mobile"
					disabled
					hint="Verified numbers are changed from account settings."
					first
				/>
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
