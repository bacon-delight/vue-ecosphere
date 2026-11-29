<script setup lang="ts">
import { EcoTag, EcoTags } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const items = `<EcoTags :items="['State University', 'Support Guild', 'Consulting Guild']" />`;
const slots = `<EcoTags>
  <EcoTag>State University</EcoTag>
  <EcoTag>Support Guild</EcoTag>
  <EcoTag>Consulting Guild</EcoTag>
</EcoTags>`;

const rows = [
	{ name: "items (EcoTags)", type: "string[]", description: "Tag labels. The default slot (EcoTag children) overrides them." },
	{ name: "label (EcoTag)", type: "string", description: "Text when you don't use the default slot." },
];
</script>

<template>
	<DocPage group="Data display" title="Tags" summary="Tag cloud, e.g. “what you have in common”." :components="['EcoTags', 'EcoTag']">
		<DemoBlock title="From an array" description="Pass the labels as items; each renders as a tag." :code="items">
			<EcoTags :items="['State University', 'Support Guild', 'Consulting Guild']" />
		</DemoBlock>
		<DemoBlock title="With EcoTag children" description="Or write the tags yourself when they need their own markup." :code="slots">
			<EcoTags>
				<EcoTag>State University</EcoTag>
				<EcoTag>Support Guild</EcoTag>
				<EcoTag>Consulting Guild</EcoTag>
			</EcoTags>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
