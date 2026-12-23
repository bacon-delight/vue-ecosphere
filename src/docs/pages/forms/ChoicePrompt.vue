<script setup lang="ts">
import { ref } from "vue";
import { EcoButton, EcoChoicePrompt } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const question = "Which section do you mean?";
const options = ["Class 2-A", "Class 2-B", "All of Class 2"];
const given = ref("");

const code = `<EcoChoicePrompt
  question="Which section do you mean?"
  :options="['Class 2-A', 'Class 2-B', 'All of Class 2']"
  :answer="given"
  @choose="given = $event"
/>`;

const optionCode = `<EcoChoicePrompt question="Which section do you mean?" :options="options" answer="Class 2-B" />`;
const wordsCode = `<EcoChoicePrompt question="Which section do you mean?" :options="options" answer="Class 3-A" />`;
const disabledCode = `<EcoChoicePrompt question="Which section do you mean?" :options="options" disabled />`;

const react = false as const;
const rows = [
	{ name: "question", type: "string", description: "Required. The question; it names the group.", react },
	{ name: "options", type: "string[]", description: "Required. Two to five ready answers; Other is added after them.", react },
	{ name: "answer", type: "string", description: "The text given. When not blank the prompt is answered: an equal option (ignoring surrounding spaces) is marked, otherwise Other is marked and the text is shown.", react },
	{ name: "disabled", type: "boolean", default: "false", description: "Nothing can be chosen and, without an answer, nothing is marked. An open field keeps its text.", react },
	{ name: "otherLabel", type: "string", default: '"Other"', description: "Label of the last button.", react },
	{ name: "otherPlaceholder", type: "string", default: '"Type your answer"', description: "Placeholder and accessible name of the field.", react },
	{ name: "sendLabel", type: "string", default: '"Send"', description: "Label of the button that sends the field.", react },
	{ name: "maxlength", type: "number", description: "Limit of the free text.", react },
	{ name: "@choose", type: "(text: string)", description: "An option's text, or the trimmed free text; never blank. The prompt does not mark itself answered: set disabled in this handler, which stops a second press, and answer once the text is sent. If sending fails, clear disabled.", react },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Choice prompt"
		summary="A question with ready answers, and Other for the reader's own words. You decide when it is answered: set disabled while the choice is being sent, then answer."
		:components="['EcoChoicePrompt']"
	>
		<DemoBlock title="Waiting for an answer" :code="code" :react="'// Not in react-ecosphere yet.'" column>
			<EcoChoicePrompt :question="question" :options="options" :answer="given" style="width: 100%; max-width: 480px" @choose="given = $event" />
			<div>
				<EcoButton variant="secondary" icon="refresh-line" :disabled="!given" @click="given = ''">Ask again</EcoButton>
			</div>
		</DemoBlock>

		<DemoBlock title="Answered with an option" :code="optionCode" :react="'// Not in react-ecosphere yet.'" column>
			<EcoChoicePrompt :question="question" :options="options" answer="Class 2-B" style="width: 100%; max-width: 480px" />
		</DemoBlock>

		<DemoBlock title="Answered in other words" :code="wordsCode" :react="'// Not in react-ecosphere yet.'" column>
			<EcoChoicePrompt :question="question" :options="options" answer="Class 3-A" style="width: 100%; max-width: 480px" />
		</DemoBlock>

		<DemoBlock title="Disabled" :code="disabledCode" :react="'// Not in react-ecosphere yet.'" column>
			<EcoChoicePrompt :question="question" :options="options" disabled style="width: 100%; max-width: 480px" />
		</DemoBlock>

		<PropsTable title="EcoChoicePrompt" :rows="rows" />
	</DocPage>
</template>
