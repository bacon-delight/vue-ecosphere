<script setup lang="ts">
import { EcoIconButton, EcoTooltip } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const basic = `<EcoTooltip text="Copy link">
  <EcoIconButton label="Copy link" icon="link" />
</EcoTooltip>`;
const basicReact = `<EcoTooltip text="Copy link">
  <EcoIconButton label="Copy link" icon="link" />
</EcoTooltip>`;

const placements = `<EcoTooltip text="Above" placement="top"><EcoIconButton label="Top" icon="arrow-up-line" outlined /></EcoTooltip>
<EcoTooltip text="Below" placement="bottom"><EcoIconButton label="Bottom" icon="arrow-down-line" outlined /></EcoTooltip>
<EcoTooltip text="Before" placement="start"><EcoIconButton label="Start" icon="arrow-left-line" outlined /></EcoTooltip>
<EcoTooltip text="After" placement="end"><EcoIconButton label="End" icon="arrow-right-line" outlined /></EcoTooltip>`;
const placementsReact = `<EcoTooltip text="Above" placement="top"><EcoIconButton label="Top" icon="arrow-up-line" outlined /></EcoTooltip>
<EcoTooltip text="Below" placement="bottom"><EcoIconButton label="Bottom" icon="arrow-down-line" outlined /></EcoTooltip>
<EcoTooltip text="Before" placement="start"><EcoIconButton label="Start" icon="arrow-left-line" outlined /></EcoTooltip>
<EcoTooltip text="After" placement="end"><EcoIconButton label="End" icon="arrow-right-line" outlined /></EcoTooltip>`;

const rich = `<EcoTooltip placement="bottom">
  <EcoIconButton label="Save draft" icon="save-3-line" />
  <template #content>Save draft <span class="note">⌘S</span></template>
</EcoTooltip>`;
const richReact = `<EcoTooltip placement="bottom" content={<>Save draft <span className="note">⌘S</span></>}>
  <EcoIconButton label="Save draft" icon="save-3-line" />
</EcoTooltip>`;

const rows = [
	{ name: "text", type: "string", description: "A few words, no full stop. The #content slot overrides it.", react: { description: "A few words, no full stop. content overrides it." } },
	{ name: "placement", type: '"top" | "bottom" | "start" | "end"', default: '"top"', description: "Side of the trigger; start and end follow the writing direction." },
	{ name: "disabled", type: "boolean", default: "false", description: "No bubble, and the trigger's aria-describedby is removed." },
	{ name: "#default", type: "slot", description: "One focusable trigger. Its first element gets aria-describedby pointing at the bubble.", react: { type: "ReactNode" } },
	{ name: "#content", type: "slot", description: "Richer bubble text (a shortcut, a short emphasis). Nothing to click.", react: { name: "content", type: "ReactNode" } },
];
</script>

<template>
	<DocPage
		group="Feedback & overlays"
		title="Tooltip"
		summary="A short label beside a control with no visible text: the [data-tip] bubble as a component, wired to its trigger with aria-describedby."
		:components="['EcoTooltip']"
	>
		<DemoBlock
			title="Tooltip"
			description="Hover for 400ms or tab to the button. The icon button keeps its own aria-label: the tooltip describes, it never names. Escape hides it."
			:code="basic"
			:react="basicReact"
		>
			<EcoTooltip text="Copy link">
				<EcoIconButton label="Copy link" icon="link" />
			</EcoTooltip>
		</DemoBlock>

		<DemoBlock
			title="Placement"
			description="The bubble sits against the trigger, not in a layer above the page: choose the side that clears the edge of a scrolling or clipped container."
			:code="placements"
			:react="placementsReact"
		>
			<div style="display: inline-flex; flex-wrap: wrap; gap: 12px; padding: 36px clamp(16px, 12vw, 64px)">
				<EcoTooltip text="Above" placement="top"><EcoIconButton label="Top" icon="arrow-up-line" outlined /></EcoTooltip>
				<EcoTooltip text="Below" placement="bottom"><EcoIconButton label="Bottom" icon="arrow-down-line" outlined /></EcoTooltip>
				<EcoTooltip text="Before" placement="start"><EcoIconButton label="Start" icon="arrow-left-line" outlined /></EcoTooltip>
				<EcoTooltip text="After" placement="end"><EcoIconButton label="End" icon="arrow-right-line" outlined /></EcoTooltip>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Rich content"
			description="The content slot takes a little markup, such as the shortcut. Do not set the icon button's own tip as well."
			:code="rich"
			:react="richReact"
		>
			<EcoTooltip placement="bottom">
				<EcoIconButton label="Save draft" icon="save-3-line" />
				<template #content>Save draft <span class="note">⌘S</span></template>
			</EcoTooltip>
		</DemoBlock>

		<PropsTable title="EcoTooltip" :rows="rows" />
	</DocPage>
</template>
