<script setup lang="ts">
import { EcoAvatar } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const sizes = `<EcoAvatar name="Kim Chen" size="xs" />
<EcoAvatar name="Kim Chen" size="sm" />
<EcoAvatar name="Felipe Alfaro" />
<EcoAvatar name="Felipe Alfaro" size="lg" />`;
const sizesReact = `<EcoAvatar name="Kim Chen" size="xs" />
<EcoAvatar name="Kim Chen" size="sm" />
<EcoAvatar name="Felipe Alfaro" />
<EcoAvatar name="Felipe Alfaro" size="lg" />`;

const initials = `<EcoAvatar name="Alex Jordan" />          <!-- AJ -->
<EcoAvatar name="Analytics warehouse" />  <!-- AW -->`;
const initialsReact = `<EcoAvatar name="Alex Jordan" />          {/* AJ */}
<EcoAvatar name="Analytics warehouse" />  {/* AW */}`;

const rows = [
	{ name: "name", type: "string", description: "Full name. Initials come from its first and last words; the default slot overrides them.", react: { description: "Full name. Initials come from its first and last words; children override them." } },
	{ name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "Four sizes; md is the 36px default." },
	{ name: "src", type: "string", description: "Photo URL, shown instead of the initials." },
	{ name: "label", type: "string", description: "Accessible name. Omit when the name is already on screen (the avatar is then aria-hidden)." },
];
</script>

<template>
	<DocPage group="Data display" title="Avatar" summary="Initials avatars in four sizes." :components="['EcoAvatar']">
		<DemoBlock title="Sizes" description="Extra small, small, default and large." :code="sizes" :react="sizesReact">
			<EcoAvatar name="Kim Chen" size="xs" />
			<EcoAvatar name="Kim Chen" size="sm" />
			<EcoAvatar name="Felipe Alfaro" />
			<EcoAvatar name="Felipe Alfaro" size="lg" />
		</DemoBlock>
		<DemoBlock
			title="Initials"
			description="Word initials, not the first two letters: Alex Jordan is AJ, Analytics warehouse AW. A decorative avatar beside a name already on screen is aria-hidden; one that is itself a control needs a label."
			:code="initials"
			:react="initialsReact"
		>
			<EcoAvatar name="Alex Jordan" />
			<EcoAvatar name="Analytics warehouse" />
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
