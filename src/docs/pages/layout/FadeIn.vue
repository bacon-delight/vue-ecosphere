<script setup lang="ts">
import { ref } from "vue";
import { EcoButton, EcoCard, EcoFadeIn } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const run = ref(0);

const code = `<EcoButton variant="secondary" icon="refresh-line" @click="run++">Show again</EcoButton>
<EcoFadeIn :key="run">
  <EcoCard title="Fees collected">₹4.2 lakh of ₹5 lakh this term.</EcoCard>
  <EcoCard title="Attendance">94% across all grades today.</EcoCard>
  <EcoCard title="Admissions">18 applications wait for review.</EcoCard>
</EcoFadeIn>`;

const rows = [
	{ name: "on", type: "boolean", default: "true", description: "Fade the blocks in. Read once, when the component mounts: a later change does nothing.", react: false as const },
	{ name: "#default", type: "slot", description: "The blocks, stacked with a gap. Each direct child fades in after the one before it; the sixth and later ones come together. What is added after the first couple of seconds appears at once.", react: false as const },
];
</script>

<template>
	<DocPage
		group="Layout"
		title="Fade in"
		summary="A column of blocks that appear one after another, once. Nothing moves when the reader asks for reduced motion."
		:components="['EcoFadeIn']"
	>
		<DemoBlock
			title="Blocks in turn"
			description="A new key mounts the column again, which is the only way to replay it."
			:code="code"
			:react="'// Not in react-ecosphere yet.'"
			column
		>
			<div>
				<EcoButton variant="secondary" icon="refresh-line" @click="run++">Show again</EcoButton>
			</div>
			<EcoFadeIn :key="run" style="max-width: 420px; width: 100%">
				<EcoCard title="Fees collected">₹4.2 lakh of ₹5 lakh this term.</EcoCard>
				<EcoCard title="Attendance">94% across all grades today.</EcoCard>
				<EcoCard title="Admissions">18 applications wait for review.</EcoCard>
			</EcoFadeIn>
		</DemoBlock>

		<PropsTable title="EcoFadeIn" :rows="rows" />
	</DocPage>
</template>
