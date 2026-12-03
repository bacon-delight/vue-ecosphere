<script setup lang="ts">
import { ref } from "vue";
import { EcoButton, EcoNotice } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const clicks = ref(0);
const showImport = ref(true);

const code = `<EcoNotice
  title="You have used all 20 requests on your plan today."
  text="Your limit resets at 9:00 AM. Everything already submitted is unaffected, and nothing unsaved is lost."
  action="See plans"
  @action="openPlans"
/>`;
const codeReact = `<EcoNotice
  title="You have used all 20 requests on your plan today."
  text="Your limit resets at 9:00 AM. Everything already submitted is unaffected, and nothing unsaved is lost."
  action="See plans"
  onAction={openPlans}
/>`;

const tones = `<EcoNotice tone="info" title="Term 2 starts on 6 January." text="Timetables publish to students a week before." />
<EcoNotice tone="success" title="Fees are reconciled." text="All 412 payments for October match the bank statement." />
<EcoNotice tone="warning" title="3 classes have no teacher." text="Students in them see an empty timetable slot." action="Assign" />
<EcoNotice tone="danger" title="The import failed." text="Row 18 has no admission number. Nothing was saved." action="Download report" />`;
const tonesReact = `<EcoNotice tone="info" title="Term 2 starts on 6 January." text="Timetables publish to students a week before." />
<EcoNotice tone="success" title="Fees are reconciled." text="All 412 payments for October match the bank statement." />
<EcoNotice tone="warning" title="3 classes have no teacher." text="Students in them see an empty timetable slot." action="Assign" />
<EcoNotice tone="danger" title="The import failed." text="Row 18 has no admission number. Nothing was saved." action="Download report" />`;

const dismiss = `<EcoNotice
  v-if="showImport"
  tone="success"
  title="Imported 120 students."
  text="They can sign in once their guardians accept the invite."
  dismissible
  @dismiss="showImport = false"
/>`;
const dismissReact = `const [showImport, setShowImport] = useState(true);

{showImport && (
  <EcoNotice
    tone="success"
    title="Imported 120 students."
    text="They can sign in once their guardians accept the invite."
    dismissible
    onDismiss={() => setShowImport(false)}
  />
)}`;

const rows = [
	{ name: "title", type: "string", description: "The fact, in bold, first." },
	{ name: "text", type: "string", description: "What it means (the default slot overrides it).", react: { description: "What it means (children override it)." } },
	{ name: "tone", type: '"warning" | "info" | "success" | "danger"', default: '"warning"', description: "Colours the stripe, icon and action link. warning is the original look; info uses the accent." },
	{ name: "icon", type: "string", description: "Leading icon (notice__i). Defaults to the tone's: information-line (warning, info), checkbox-circle-line (success), close-circle-line (danger)." },
	{ name: "action", type: "string", description: "One action link (notice__a); emits action. Or use the #action slot.", react: { type: "ReactNode", description: "One action link (notice__a): text renders the link and calls onAction. A node instead replaces the link." } },
	{ name: "dismissible", type: "boolean", default: "false", description: "Adds a small × (notice__x) that emits dismiss. The parent removes the notice.", react: { description: "Adds a small × (notice__x) that calls onDismiss. The parent removes the notice." } },
	{ name: "dismissLabel", type: "string", default: '"Dismiss"', description: "Accessible name of the × button." },
	{ name: "@action / @dismiss", type: "() => void", description: "The action link was pressed / the × was pressed." },
];
</script>

<template>
	<DocPage
		group="Feedback & overlays"
		title="Notice"
		summary="An inline notice with an icon, a body and one action, in four tones."
		:components="['EcoNotice']"
	>
		<DemoBlock
			title="Notice"
			description="The icon sits with the first line; the action centres itself. Vertical spacing is the parent's job."
			:code="code"
			:react="codeReact"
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

		<DemoBlock
			title="Tones"
			description="info for neutral news, success for something done, warning (the default) for a limit, danger for something that failed or cannot be undone. The words carry the meaning as well as the colour."
			:code="tones"
			:react="tonesReact"
			column
		>
			<EcoNotice tone="info" title="Term 2 starts on 6 January." text="Timetables publish to students a week before." />
			<EcoNotice tone="success" title="Fees are reconciled." text="All 412 payments for October match the bank statement." />
			<EcoNotice tone="warning" title="3 classes have no teacher." text="Students in them see an empty timetable slot." action="Assign" />
			<EcoNotice tone="danger" title="The import failed." text="Row 18 has no admission number. Nothing was saved." action="Download report" />
		</DemoBlock>

		<DemoBlock
			title="Dismissible"
			description="The × only emits dismiss: remove the notice with v-if, and remember the choice if it should stay gone."
			:code="dismiss"
			:react="dismissReact"
			column
		>
			<EcoNotice
				v-if="showImport"
				tone="success"
				title="Imported 120 students."
				text="They can sign in once their guardians accept the invite."
				dismissible
				@dismiss="showImport = false"
			/>
			<div v-else><EcoButton variant="tertiary" size="sm" @click="showImport = true">Show it again</EcoButton></div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
