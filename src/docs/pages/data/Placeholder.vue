<script setup lang="ts">
import { EcoPlaceholder } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const sizes = `<div class="crow">
  <EcoPlaceholder width="30px" height="38px" radius="4px" />
  <EcoPlaceholder width="120px" height="80px" radius="var(--r-md)" />
  <EcoPlaceholder height="80px" radius="var(--r-md)" style="flex:1" />
</div>`;
const sizesReact = `<div className="crow">
  <EcoPlaceholder width="30px" height="38px" radius="4px" />
  <EcoPlaceholder width="120px" height="80px" radius="var(--r-md)" />
  <EcoPlaceholder height="80px" radius="var(--r-md)" style={{ flex: 1 }} />
</div>`;

const scan = `<EcoPlaceholder caption="Scanned sheet · page 2 of 4 · question 3 and 4" />`;
const scanReact = `<EcoPlaceholder caption="Scanned sheet · page 2 of 4 · question 3 and 4" />`;

const rows = [
	{ name: "width / height", type: "string", description: "CSS size. Omit to let the layout size it." },
	{ name: "radius", type: "string", description: "CSS border radius, e.g. var(--r-md)." },
	{ name: "caption", type: "string", description: "Render the scan viewport (300px minimum) with this caption plate. Name the page and question." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Placeholder"
		summary="A hatch for space that is empty, and the captioned viewport a scanned page sits in."
		:components="['EcoPlaceholder']"
	>
		<DemoBlock
			title="ph — at three sizes"
			description="A hatch reads as “nothing is here”; a grey box reads as “something is loading”. Use Skeleton for the second."
			:code="sizes"
			:react="sizesReact"
			column
		>
			<div class="crow">
				<EcoPlaceholder width="30px" height="38px" radius="4px" />
				<EcoPlaceholder width="120px" height="80px" radius="var(--r-md)" />
				<EcoPlaceholder height="80px" radius="var(--r-md)" style="flex: 1" />
			</div>
		</DemoBlock>

		<DemoBlock
			title="scan — a viewport with its caption plate"
			description="The caption sits on an ink plate so white text clears 4.5:1 over a photographed page."
			:code="scan"
			:react="scanReact"
			column
		>
			<EcoPlaceholder caption="Scanned sheet · page 2 of 4 · question 3 and 4" />
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
