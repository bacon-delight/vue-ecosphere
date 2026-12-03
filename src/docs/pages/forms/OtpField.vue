<script setup lang="ts">
import { ref } from "vue";
import { EcoOtpField } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const six = ref("428");
const pin = ref("4289");
const access = ref("42891");
const wrong = ref("428913");
const completed = ref("");

const sixCode = `<EcoOtpField v-model="code" label="Verification code"
  hint="We sent it to +91 98••• •••21." @complete="(c) => (completed = c)" first />`;
const sixCodeReact = `const [code, setCode] = useState("");
const [completed, setCompleted] = useState("");

<EcoOtpField value={code} onChange={setCode} label="Verification code"
  hint="We sent it to +91 98••• •••21." onComplete={setCompleted} first />`;
const four = `<EcoOtpField v-model="pin" label="PIN" :length="4" first />`;
const fourReact = `const [pin, setPin] = useState("4289");

<EcoOtpField value={pin} onChange={setPin} label="PIN" length={4} first />`;
const five = `<EcoOtpField v-model="access" label="Access code" :length="5" size="sm" :group-after="2" first />`;
const fiveReact = `const [access, setAccess] = useState("42891");

<EcoOtpField value={access} onChange={setAccess} label="Access code" length={5} size="sm" groupAfter={2} first />`;
const invalid = `<EcoOtpField v-model="wrong" label="Verification code"
  error="That code has expired. Send a new one." first />`;
const invalidReact = `const [wrong, setWrong] = useState("428913");

<EcoOtpField value={wrong} onChange={setWrong} label="Verification code"
  error="That code has expired. Send a new one." first />`;

const rows = [
	{ name: "v-model", type: "string", default: '""', description: "The digits entered so far." },
	{ name: "length", type: "4 | 5 | 6", default: "6", description: "One box per digit, so the length is visible before typing." },
	{ name: "size", type: '"md" | "sm"', default: '"md"', description: "Smaller boxes (otp--sm)." },
	{ name: "groupAfter", type: "number", description: "Put an otp__sep after this many digits." },
	{ name: "error / invalid", type: "string / boolean", description: "The whole group turns is-invalid: a wrong code is wrong as a whole." },
	{ name: "label / required / hint / first / disabled", type: "—", description: "Field props. Say where the code went in the hint, masked." },
	{ name: "groupLabel", type: "string", default: '"Verification code"', description: "Group name when there is no label." },
	{ name: "@complete", type: "(code: string) => void", description: "Every box is filled (typing or paste)." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="OTP field"
		summary="A one-time code, one box per digit, in four, five or six digits."
		:components="['EcoOtpField']"
	>
		<DemoBlock
			title="Six digits"
			description="Typing advances, Backspace goes back, and pasting a code fills every box."
			:code="sixCode" :react="sixCodeReact"
			column
		>
			<EcoOtpField v-model="six" label="Verification code" hint="We sent it to +91 98••• •••21." first @complete="(c: string) => (completed = c)" />
			<p class="caption">
				Value: <code class="doc-code-inline">{{ JSON.stringify(six) }}</code> · Completed:
				<code class="doc-code-inline">{{ completed || "—" }}</code>
			</p>
		</DemoBlock>
		<DemoBlock title="Four digits" :code="four" :react="fourReact" column>
			<EcoOtpField v-model="pin" label="PIN" :length="4" first />
		</DemoBlock>
		<DemoBlock title="Five, grouped" :code="five" :react="fiveReact" column>
			<EcoOtpField v-model="access" label="Access code" :length="5" size="sm" :group-after="2" first />
		</DemoBlock>
		<DemoBlock title="Wrong code" description="Always offer a way to send another." :code="invalid" :react="invalidReact" column>
			<EcoOtpField v-model="wrong" label="Verification code" error="That code has expired. Send a new one." first />
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
