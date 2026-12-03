<script setup lang="ts">
import { EcoChecklist } from "vue-ecosphere";
import type { EcoBreakdownPart, EcoChecklistStep } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const scheme: EcoChecklistStep[] = [
	{ label: "Moment of inertia stated correctly · ½MR²", score: "1 / 1" },
	{ label: "Rolling condition applied · a = Rα", score: "1 / 1" },
	{ label: "Friction force derived from torque balance", met: false, score: "0 / 2" },
	{ label: "Numerical answer with units", score: "1 / 1" },
];
const readiness: EcoChecklistStep[] = [
	{ label: "Class teacher assigned" },
	{ label: "Home room mapped" },
	{ label: "Timetable validated" },
	{ label: "Register not yet opened", met: false },
];
const parts: EcoBreakdownPart[] = [
	{ label: "Section A · multiple choice", formula: "10 × 1", tag: "Remember", value: 10 },
	{ label: "Section B · short answer", formula: "6 × 3", tag: "Understand", value: 18 },
	{ label: "Section C · long answer", formula: "4 × 5", tag: "Apply", value: 20 },
];

const schemeCode = `<EcoChecklist :steps="[
  { label: 'Moment of inertia stated correctly · ½MR²', score: '1 / 1' },
  { label: 'Rolling condition applied · a = Rα', score: '1 / 1' },
  { label: 'Friction force derived from torque balance', met: false, score: '0 / 2' },
  { label: 'Numerical answer with units', score: '1 / 1' },
]" />`;
const schemeCodeReact = `<EcoChecklist
  steps={[
    { label: "Moment of inertia stated correctly · ½MR²", score: "1 / 1" },
    { label: "Rolling condition applied · a = Rα", score: "1 / 1" },
    { label: "Friction force derived from torque balance", met: false, score: "0 / 2" },
    { label: "Numerical answer with units", score: "1 / 1" },
  ]}
/>`;
const readyCode = `<EcoChecklist :steps="[
  { label: 'Class teacher assigned' },
  { label: 'Home room mapped' },
  { label: 'Timetable validated' },
  { label: 'Register not yet opened', met: false },
]" />`;
const readyCodeReact = `<EcoChecklist
  steps={[
    { label: "Class teacher assigned" },
    { label: "Home room mapped" },
    { label: "Timetable validated" },
    { label: "Register not yet opened", met: false },
  ]}
/>`;
const bpCode = `<EcoChecklist :parts="[
  { label: 'Section A · multiple choice', formula: '10 × 1', tag: 'Remember', value: 10 },
  { label: 'Section B · short answer', formula: '6 × 3', tag: 'Understand', value: 18 },
  { label: 'Section C · long answer', formula: '4 × 5', tag: 'Apply', value: 20 },
]" />`;
const bpCodeReact = `<EcoChecklist
  parts={[
    { label: "Section A · multiple choice", formula: "10 × 1", tag: "Remember", value: 10 },
    { label: "Section B · short answer", formula: "6 × 3", tag: "Understand", value: 18 },
    { label: "Section C · long answer", formula: "4 × 5", tag: "Apply", value: 20 },
  ]}
/>`;

const props = [
	{ name: "steps", type: "EcoChecklistStep[]", description: "{ label, met?, score? }. met: false renders step--miss with a cross: the glyph differs, not only the colour." },
	{ name: "parts", type: "EcoBreakdownPart[]", description: "{ label, formula?, tag?, value }: the bp rows under a total. Showing 10 × 1 beside the 10 makes the figure checkable by hand." },
	{ name: "default slot", type: "—", description: "Extra rows after the generated ones.", react: { name: "children", type: "ReactNode" } },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Checklist"
		summary="Two thin rows that carry an audit trail: step for what was satisfied, bp for how a total was reached."
		:components="['EcoChecklist']"
	>
		<DemoBlock title="A mark scheme, one step per criterion" :code="schemeCode" :react="schemeCodeReact" column>
			<div style="max-width: 560px"><EcoChecklist :steps="scheme" /></div>
		</DemoBlock>
		<DemoBlock title="A readiness check" description="One step per prerequisite: the same question — what did and did not pass." :code="readyCode" :react="readyCodeReact" column>
			<div style="max-width: 560px"><EcoChecklist :steps="readiness" /></div>
		</DemoBlock>
		<DemoBlock title="Breakdown under a total" :code="bpCode" :react="bpCodeReact" column>
			<div style="max-width: 560px"><EcoChecklist :parts="parts" /></div>
		</DemoBlock>
		<PropsTable :rows="props" />
	</DocPage>
</template>
