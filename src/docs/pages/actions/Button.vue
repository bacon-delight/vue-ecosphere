<script setup lang="ts">
import { ref } from "vue";
import { EcoButton } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const variants = `<EcoButton variant="primary" icon="add-line">New request</EcoButton>
<EcoButton>Browse all records</EcoButton>
<EcoButton variant="tertiary">Cancel</EcoButton>
<EcoButton variant="danger" icon="delete-bin-line">Delete request</EcoButton>`;
const variantsReact = `<EcoButton variant="primary" icon="add-line">New request</EcoButton>
<EcoButton>Browse all records</EcoButton>
<EcoButton variant="tertiary">Cancel</EcoButton>
<EcoButton variant="danger" icon="delete-bin-line">Delete request</EcoButton>`;

const sizes = `<EcoButton variant="primary" size="sm">View activity</EcoButton>
<EcoButton variant="danger" size="sm">Revoke access</EcoButton>`;
const sizesReact = `<EcoButton variant="primary" size="sm">View activity</EcoButton>
<EcoButton variant="danger" size="sm">Revoke access</EcoButton>`;

const disabled = `<EcoButton variant="primary" icon="add-line" disabled>New request</EcoButton>`;
const disabledReact = `<EcoButton variant="primary" icon="add-line" disabled>New request</EcoButton>`;

const saving = ref(false);
function save() {
	saving.value = true;
	setTimeout(() => (saving.value = false), 2000);
}

const loading = `<EcoButton variant="primary" icon="save-line" :loading="saving" @click="save">Save changes</EcoButton>
<EcoButton variant="danger" size="sm" loading>Revoke access</EcoButton>
<EcoButton loading>Export</EcoButton>`;
const loadingReact = `const [saving, setSaving] = useState(false);

<EcoButton variant="primary" icon="save-line" loading={saving} onClick={save}>Save changes</EcoButton>
<EcoButton variant="danger" size="sm" loading>Revoke access</EcoButton>
<EcoButton loading>Export</EcoButton>`;

const onfill = `<div class="hero__cta">
  <EcoButton variant="onfill" icon-end="arrow-right-line">Message them</EcoButton>
  <EcoButton variant="ghostfill">Browse all records</EcoButton>
</div>`;
const onfillReact = `<div className="hero__cta">
  <EcoButton variant="onfill" iconEnd="arrow-right-line">Message them</EcoButton>
  <EcoButton variant="ghostfill">Browse all records</EcoButton>
</div>`;

const topbar = `<nav aria-label="Actions">
  <EcoButton variant="tertiary" to="/docs/actions/button">Button</EcoButton>
  <EcoButton variant="tertiary" to="/docs/actions/link">Link</EcoButton>
</nav>`;

const routed = `<EcoButton variant="primary" to="/docs/actions/link" icon-end="arrow-right-line">See links</EcoButton>
<EcoButton :to="{ name: 'request', params: { id } }">Open request</EcoButton>`;
const routedReact = `import { Link } from "react-router";

<EcoButton variant="primary" as={Link} to="/docs/actions/link" iconEnd="arrow-right-line">See links</EcoButton>
<EcoButton as={Link} to={\`/requests/\${id}\`}>Open request</EcoButton>`;
const topbarReact = `{/* With a router, pass the current page yourself: aria-current="page" */}
<nav aria-label="Actions">
  <EcoButton variant="tertiary" as={Link} to="/docs/actions/button" aria-current={path === "/docs/actions/button" ? "page" : undefined}>Button</EcoButton>
  <EcoButton variant="tertiary" as={Link} to="/docs/actions/link" aria-current={path === "/docs/actions/link" ? "page" : undefined}>Link</EcoButton>
</nav>`;

const rows = [
	{ name: "variant", type: '"primary" | "secondary" | "tertiary" | "danger" | "onfill" | "ghostfill"', default: '"secondary"', description: "Visual weight. One primary (or danger) per region." },
	{ name: "size", type: '"md" | "sm"', default: '"md"', description: "Small buttons sit inside rows and cards." },
	{ name: "icon", type: "string", description: "Leading RemixIcon name without the ri- prefix." },
	{ name: "iconEnd", type: "string", description: "Trailing icon, nudged on hover (use an arrow)." },
	{ name: "label", type: "string", description: "Text when you don't use the default slot.", react: { description: "Text when you don't pass children." } },
	{ name: "wide", type: "boolean", default: "false", description: "Stretch to the container width." },
	{ name: "href", type: "string", description: "Render as an anchor.", react: { description: "Render as an anchor. Other anchor attributes (target, rel) pass through." } },
	{ name: "to", type: "string | RouteLocationRaw", description: "Navigate through vue-router's RouterLink (an anchor with the resolved href) when the app has it installed; a string falls back to a plain link. Disabled or loading renders a button.", react: { name: "to / as", type: "string | object / ElementType", description: "as is your router's link component (react-router's Link, Next.js's Link); it gets to (or href) and must render an a. Without as, a string to becomes the href." } },
	{ name: "type", type: '"button" | "submit" | "reset"', default: '"button"', description: "Native button type." },
	{ name: "disabled", type: "boolean", default: "false", description: "Pair with text that explains why." },
	{ name: "loading", type: "boolean", default: "false", description: "The action is running: a spinner replaces the leading icon, the label stays, aria-busy is set and clicks (and form submits) are ignored. Keeps the variant colour and focus; an href button renders as a button meanwhile." },
];
</script>

<template>
	<DocPage
		group="Actions"
		title="Button"
		summary="The one primary per region, with secondary, tertiary, danger and on-fill variants."
		:components="['EcoButton']"
	>
		<DemoBlock
			title="Variants"
			description="One filled button per region. A danger button is the destructive primary and counts as that one: its label names the consequence, never “OK”."
			:code="variants"
			:react="variantsReact"
		>
			<EcoButton variant="primary" icon="add-line">New request</EcoButton>
			<EcoButton>Browse all records</EcoButton>
			<EcoButton variant="tertiary">Cancel</EcoButton>
			<EcoButton variant="danger" icon="delete-bin-line">Delete request</EcoButton>
		</DemoBlock>

		<DemoBlock title="Small" description="For actions inside rows, cards and toolbars." :code="sizes" :react="sizesReact">
			<EcoButton variant="primary" size="sm">View activity</EcoButton>
			<EcoButton variant="danger" size="sm">Revoke access</EcoButton>
		</DemoBlock>

		<DemoBlock title="Disabled" description="Always pair a disabled control with text that says why." :code="disabled" :react="disabledReact">
			<EcoButton variant="primary" icon="add-line" disabled>New request</EcoButton>
		</DemoBlock>

		<DemoBlock
			title="Loading"
			description="While the action runs, the spinner takes the leading icon's place and the label stays, so the button barely moves. It keeps its colour and focus, and ignores clicks."
			:code="loading"
			:react="loadingReact"
		>
			<EcoButton variant="primary" icon="save-line" :loading="saving" @click="save">Save changes</EcoButton>
			<EcoButton variant="danger" size="sm" loading>Revoke access</EcoButton>
			<EcoButton loading>Export</EcoButton>
		</DemoBlock>

		<DemoBlock
			title="Through the router"
			description="With vue-router installed, `to` renders an anchor with the resolved href and navigates without a page load. Middle-click and modifier-clicks still open a new tab."
			:code="routed" :react="routedReact"
		>
			<EcoButton variant="primary" to="/docs/actions/link" icon-end="arrow-right-line">See links</EcoButton>
		</DemoBlock>

		<DemoBlock
			title="Current page"
			description="The button for the route you are on carries aria-current=&quot;page&quot;, and a tertiary one shows it, so a row of them works as a topbar."
			:code="topbar" :react="topbarReact"
		>
			<nav aria-label="Actions" style="display: flex; gap: 4px">
				<EcoButton variant="tertiary" to="/docs/actions/button">Button</EcoButton>
				<EcoButton variant="tertiary" to="/docs/actions/link">Link</EcoButton>
			</nav>
		</DemoBlock>

		<DemoBlock title="On fill" description="Only on the hero wash: a white button and a glass ghost." :code="onfill" :react="onfillReact">
			<div style="background: var(--surface-inverse); padding: 20px; border-radius: var(--r-lg)">
				<div class="hero__cta">
					<EcoButton variant="onfill" icon-end="arrow-right-line">Message them</EcoButton>
					<EcoButton variant="ghostfill">Browse all records</EcoButton>
				</div>
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
