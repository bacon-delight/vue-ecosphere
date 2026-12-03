<script setup lang="ts">
import { ref } from "vue";
import { EcoDivider, EcoTextField, EcoFieldGrid } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const student = ref("Kiara Casmer");
const grade = ref("Grade 7");
const guardian = ref("");
const phone = ref("");

const plain = `<p class="body-sm">Fees are billed per term.</p>
<EcoDivider />
<p class="body-sm">Late fees apply after the 10th.</p>`;

const labelled = `<EcoDivider label="Student" first />
<EcoFieldGrid first>
  <EcoTextField v-model="student" label="Name" />
  <EcoTextField v-model="grade" label="Grade" />
</EcoFieldGrid>
<EcoDivider label="Guardian details" />
<EcoFieldGrid first>
  <EcoTextField v-model="guardian" label="Name" />
  <EcoTextField v-model="phone" label="Phone" type="tel" />
</EcoFieldGrid>`;

const centred = `<EcoDivider label="Or" align="center" />`;

const rows = [
	{ name: "label", type: "string", description: "Text on the rule (divider__t), in small caps; the default slot overrides it. Without either, a plain <hr>." },
	{ name: "align", type: '"start" | "center"', default: '"start"', description: "Label at the start of the rule (section labels) or centred on it (an Or between two routes)." },
	{ name: "first", type: "boolean", default: "false", description: "First thing in its container: drops the top margin (divider--first)." },
];
</script>

<template>
	<DocPage
		group="Layout"
		title="Divider"
		summary="A hairline between two runs of content on one surface, optionally naming the run below it."
		:components="['EcoDivider']"
	>
		<DemoBlock title="Rule" description="An hr in the border colour, a card gap above and below." :code="plain" column>
			<p class="body-sm">Fees are billed per term.</p>
			<EcoDivider />
			<p class="body-sm">Late fees apply after the 10th.</p>
		</DemoBlock>

		<DemoBlock
			title="Labelled"
			description="The label names the fields that follow, so the rule sits a section gap below what came before and a card gap above what it heads."
			:code="labelled"
			column
		>
			<div style="max-width: 560px">
				<EcoDivider label="Student" first />
				<EcoFieldGrid first>
					<EcoTextField v-model="student" label="Name" />
					<EcoTextField v-model="grade" label="Grade" />
				</EcoFieldGrid>
				<EcoDivider label="Guardian details" />
				<EcoFieldGrid first>
					<EcoTextField v-model="guardian" label="Name" />
					<EcoTextField v-model="phone" label="Phone" type="tel" />
				</EcoFieldGrid>
			</div>
		</DemoBlock>

		<DemoBlock title="Centred" description="For a short word between two alternatives." :code="centred" column>
			<div style="max-width: 360px; width: 100%">
				<EcoDivider label="Or" align="center" first />
			</div>
		</DemoBlock>

		<PropsTable title="EcoDivider" :rows="rows" />
	</DocPage>
</template>
