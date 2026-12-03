<script setup lang="ts">
import { EcoQuestionItem } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const scheme = [
	{ label: "Rolling condition stated · v = Rω", score: "1 / 1" },
	{ label: "Point of contact identified as instantaneously at rest", score: "1 / 1" },
	{ label: "No displacement at the point of application", met: false, score: "0 / 1" },
];

const paperCode = `<EcoQuestionItem
  :number="3"
  :marks="5"
  question="A solid cylinder of mass 4 kg and radius 0.2 m rolls without slipping down a 30° incline. Find its linear acceleration and the frictional force acting on it."
  :sources="['NCERT Physics 11 · ch 7.4', 'Board 2023 · Q14']"
  tag="Apply"
/>`;
const paperCodeReact = `<EcoQuestionItem
  number={3}
  marks={5}
  question="A solid cylinder of mass 4 kg and radius 0.2 m rolls without slipping down a 30° incline. Find its linear acceleration and the frictional force acting on it."
  sources={["NCERT Physics 11 · ch 7.4", "Board 2023 · Q14"]}
  tag="Apply"
/>`;
const markedCode = `<EcoQuestionItem
  :number="4"
  :marks="3"
  question="State the condition for rolling without slipping and explain why static friction does no work in this case."
  :steps="[
    { label: 'Rolling condition stated · v = Rω', score: '1 / 1' },
    { label: 'Point of contact identified as instantaneously at rest', score: '1 / 1' },
    { label: 'No displacement at the point of application', met: false, score: '0 / 1' },
  ]"
/>`;
const markedCodeReact = `<EcoQuestionItem
  number={4}
  marks={3}
  question="State the condition for rolling without slipping and explain why static friction does no work in this case."
  steps={[
    { label: "Rolling condition stated · v = Rω", score: "1 / 1" },
    { label: "Point of contact identified as instantaneously at rest", score: "1 / 1" },
    { label: "No displacement at the point of application", met: false, score: "0 / 1" },
  ]}
/>`;

const props = [
	{ name: "number", type: "number | string", description: "In a fixed 20px column; everything beneath indents to clear it." },
	{ name: "question", type: "string", description: "The question prose; the default slot overrides it.", react: { description: "The question prose; children override it." } },
	{ name: "marks", type: "number | string", description: "A number renders as “5 marks”, in tabular figures at the end of the top row." },
	{ name: "sources", type: "string[]", description: "cite chips: where the question came from. An unattributed question is one a teacher has to verify." },
	{ name: "tag", type: "string", description: "A neutral badge after the sources (“Apply”)." },
	{ name: "steps", type: "EcoChecklistStep[]", description: "The mark scheme as Checklist steps, one per criterion with the marks awarded." },
	{ name: "#footer", type: "—", description: "Anything else that hangs off the question." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Question item"
		summary="A question as it appears in a paper or a marked script: number, question, marks, and what hangs off it."
		:components="['EcoQuestionItem']"
	>
		<DemoBlock title="In a paper, with its provenance" :code="paperCode" :react="paperCodeReact" column>
			<div style="max-width: 680px">
				<EcoQuestionItem
					:number="3"
					:marks="5"
					question="A solid cylinder of mass 4 kg and radius 0.2 m rolls without slipping down a 30° incline. Find its linear acceleration and the frictional force acting on it."
					:sources="['NCERT Physics 11 · ch 7.4', 'Board 2023 · Q14']"
					tag="Apply"
				/>
			</div>
		</DemoBlock>
		<DemoBlock title="In a marked script, with its mark scheme" :code="markedCode" :react="markedCodeReact" column>
			<div style="max-width: 680px">
				<EcoQuestionItem
					:number="4"
					:marks="3"
					question="State the condition for rolling without slipping and explain why static friction does no work in this case."
					:steps="scheme"
				/>
			</div>
		</DemoBlock>
		<PropsTable :rows="props" />
	</DocPage>
</template>
