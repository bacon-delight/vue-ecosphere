<script setup lang="ts">
import { ref } from "vue";
import { EcoTextarea } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const notes = ref("");
const summary = ref("Two checks are still running; the release is otherwise ready.");
const handover = ref(
	"The deploy request is waiting on two checks: the integration suite, which finishes in about ten minutes, and the security scan, which needs someone from platform to approve the exception filed on Tuesday.\n\nIf both pass, nothing else is blocking the release.",
);
const reason = ref(
	"Revoking access for the contractor group, effective at the end of the week, per the security review that closed on Monday afternoon.",
);

const basic = `<EcoTextarea v-model="notes" label="Notes" placeholder="What should the next person know?" first />`;
const counter = `<EcoTextarea v-model="summary" label="Summary" size="sm" :maxlength="140"
  hint="Shown at the top of the request." first />`;
const long = `<EcoTextarea v-model="handover" label="Handover" size="lg" first />`;
const over = `<EcoTextarea v-model="reason" label="Reason" size="sm" :maxlength="120"
  :error="reason.length > 120 ? 'Trim it to 120 characters.' : undefined" first />`;

const rows = [
	{ name: "v-model", type: "string", default: '""', description: "The text." },
	{ name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "A sentence, a paragraph, a handover note." },
	{ name: "maxlength", type: "number", description: "Shows the charcount, is-over past the limit. Not enforced natively." },
	{ name: "label / required / hint / error / invalid / first", type: "—", description: "Field props; the error replaces the hint." },
	{ name: "placeholder / disabled / readonly / id", type: "—", description: "Native textarea attributes." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Textarea"
		summary="The multi-line field in three heights, with an optional counter."
		:components="['EcoTextarea']"
	>
		<DemoBlock title="Textarea" :code="basic" column>
			<div style="max-width: 420px">
				<EcoTextarea v-model="notes" label="Notes" placeholder="What should the next person know?" first />
			</div>
		</DemoBlock>
		<DemoBlock
			title="With a counter"
			description="Only where a real limit exists. Type to watch the count."
			:code="counter"
			column
		>
			<div style="max-width: 420px">
				<EcoTextarea v-model="summary" label="Summary" size="sm" :maxlength="140" hint="Shown at the top of the request." first />
			</div>
		</DemoBlock>
		<DemoBlock title="Filled, long" :code="long" column>
			<div style="max-width: 420px"><EcoTextarea v-model="handover" label="Handover" size="lg" first /></div>
		</DemoBlock>
		<DemoBlock
			title="Over the limit"
			description="The counter turns is-over and the fix goes in the error beside it. Trim the text to clear it."
			:code="over"
			column
		>
			<div style="max-width: 420px">
				<EcoTextarea
					v-model="reason"
					label="Reason"
					size="sm"
					:maxlength="120"
					:error="reason.length > 120 ? 'Trim it to 120 characters.' : undefined"
					first
				/>
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
