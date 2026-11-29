<script setup lang="ts">
import { ref } from "vue";
import { EcoNotice } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const clicks = ref(0);

const code = `<EcoNotice
  title="You have used all 20 requests on your plan today."
  text="Your limit resets at 9:00 AM. Everything already submitted is unaffected, and nothing unsaved is lost."
  action="See plans"
  @action="openPlans"
/>`;

const rows = [
	{ name: "title", type: "string", description: "The fact, in bold, first." },
	{ name: "text", type: "string", description: "What it means (the default slot overrides it)." },
	{ name: "icon", type: "string", default: '"information-line"', description: "Leading icon (notice__i)." },
	{ name: "action", type: "string", description: "One action link (notice__a); emits action. Or use the #action slot." },
];
</script>

<template>
	<DocPage
		group="Feedback & overlays"
		title="Notice"
		summary="An inline plan or limit notice with an icon, a body and one action."
		:components="['EcoNotice']"
	>
		<DemoBlock
			title="Notice"
			description="The icon sits with the first line; the action centres itself. Vertical spacing is the parent's job."
			:code="code"
			column
		>
			<EcoNotice
				title="You have used all 20 requests on your plan today."
				text="Your limit resets at 9:00 AM. Everything already submitted is unaffected, and nothing unsaved is lost."
				action="See plans"
				@action="clicks++"
			/>
			<p v-if="clicks" class="caption" style="margin: 0; color: var(--text-secondary)">See plans clicked {{ clicks }}×</p>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
