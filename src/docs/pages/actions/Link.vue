<script setup lang="ts">
import { EcoLink } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const arrow = `<EcoLink href="#" arrow>View all</EcoLink>`;
const arrowReact = `<EcoLink href="#" arrow>View all</EcoLink>`;
const button = `<EcoLink @click="markAllRead">Mark all as read</EcoLink>`;
const buttonReact = `<EcoLink onClick={markAllRead}>Mark all as read</EcoLink>`;
const ul = `<EcoLink underline>See plans</EcoLink>`;
const ulReact = `<EcoLink underline>See plans</EcoLink>`;
const routed = `<EcoLink to="/docs/actions/button" arrow>See buttons</EcoLink>`;
const routedReact = `<EcoLink as={Link} to="/docs/actions/button" arrow>See buttons</EcoLink>`;

const rows = [
	{ name: "href", type: "string", description: "Render an anchor. Without it the link is a button for an in-page action." },
	{ name: "to", type: "string | RouteLocationRaw", description: "Navigate through vue-router's RouterLink (an anchor with the resolved href) when the app has it installed; a string falls back to a plain link.", react: { name: "to / as", type: "string | object / ElementType", description: "as is your router's link component (react-router's Link, Next.js's Link); it gets to (or href) and must render an a. Without as, a string to becomes the href." } },
	{ name: "label", type: "string", description: "Text when you don't use the default slot.", react: { description: "Text when you don't pass children." } },
	{ name: "arrow", type: "boolean", default: "false", description: "Trailing arrow that nudges on hover." },
	{ name: "underline", type: "boolean", default: "false", description: "Underlined (link--ul)." },
	{ name: "type", type: '"button" | "submit" | "reset"', default: '"button"', description: "Native type when rendered as a button." },
	{ name: "disabled", type: "boolean", default: "false", description: "Disabled button, or an anchor with aria-disabled and no href." },
];
</script>

<template>
	<DocPage
		group="Actions"
		title="Link"
		summary="Inline text links: plain, underlined, and with a trailing arrow."
		:components="['EcoLink']"
	>
		<DemoBlock title="With arrow" description="For “see more” exits at the end of a card or section." :code="arrow" :react="arrowReact">
			<EcoLink href="#" arrow>View all</EcoLink>
		</DemoBlock>
		<DemoBlock title="Button link" description="An action that changes the page, not the location, is a button styled as a link." :code="button" :react="buttonReact">
			<EcoLink>Mark all as read</EcoLink>
		</DemoBlock>
		<DemoBlock title="Underlined" description="Inside running text, where colour alone should not carry the link." :code="ul" :react="ulReact">
			<EcoLink underline>See plans</EcoLink>
		</DemoBlock>
		<DemoBlock title="Through the router" description="With vue-router installed, `to` renders an anchor with the resolved href and navigates without a page load." :code="routed" :react="routedReact">
			<EcoLink to="/docs/actions/button" arrow>See buttons</EcoLink>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
