<script setup lang="ts">
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import { framework } from "../../framework";
import { EcoNotice } from "vue-ecosphere";

const rows: { old: string; next: string; note: string }[] = [
	{ old: "v-eco-button", next: "EcoButton", note: "type → variant (primary | secondary | tertiary | danger). size is md | sm." },
	{ old: "v-eco-link", next: "EcoLink", note: "Inline link, optional underline and trailing arrow." },
	{ old: "v-eco-input", next: "EcoTextField", note: "v-model; label, required, hint and error props render the field wrapper." },
	{ old: "v-eco-textarea", next: "EcoTextarea", note: "Three heights and an optional character counter." },
	{ old: "v-eco-checkbox", next: "EcoCheckbox", note: "Native checkbox inside a label; indeterminate supported." },
	{ old: "v-eco-checkbox-group", next: "EcoCheckboxGroup", note: "v-model is an array of values." },
	{ old: "v-eco-choice-chips", next: "EcoChoicePills", note: "Many small values chosen at once." },
	{ old: "v-eco-dropdown", next: "EcoSelect", note: "Listbox with keyboard navigation and type-ahead." },
	{ old: "v-eco-search-dropdown", next: "EcoSelect / EcoSearchField", note: "Use EcoSearchField for search, EcoSelect for choosing." },
	{ old: "v-eco-radio, v-eco-radio-group", next: "EcoSegmented or EcoSelect", note: "The system has no radio style: use Segmented for 2–5 short options, Select beyond that." },
	{ old: "v-eco-switch", next: "EcoCheckbox", note: "Removed. Settings saved with a form are checkboxes; instant actions are buttons." },
	{ old: "v-eco-color-picker", next: "—", note: "Removed: outside the system's scope. Use a native input type=\"color\"." },
	{ old: "v-eco-icon", next: "EcoIcon", note: "Still RemixIcon, now bundled. name=\"add-line\" (the ri- prefix is optional)." },
	{ old: "v-eco-avatar", next: "EcoAvatar", note: "Initials avatars in four sizes." },
	{ old: "v-eco-tag", next: "EcoTag / EcoTags", note: "Status now lives in EcoBadge and EcoScore." },
	{ old: "v-eco-stepper", next: "EcoProgressSteps", note: "Steps with done, current, upcoming and error states." },
	{ old: "v-eco-tab-navigation", next: "EcoTabs", note: "v-model is the active key; counts and notification badges built in." },
	{ old: "v-eco-menu", next: "EcoMenu", note: "Popover menu with keyboard support; v-model:open." },
	{ old: "v-eco-sidebar, v-eco-navbar", next: "EcoAppShell + EcoNavItem", note: "One frame: sidebar, topbar and work area, with a collapsible rail." },
	{ old: "v-eco-breadcrumb", next: "EcoPageHeader", note: "Removed. The page header's eyebrow carries the location." },
];

const before = `// 0.x
app.use(Ecosphere);
app.config.globalProperties.$ecosphere.theming.setTheme("dark");

<v-eco-button label="Save" type="primary" />
<v-eco-input v-model="name" label="Name" />`;

const after = `// 1.0
import Ecosphere from "vue-ecosphere";
import "vue-ecosphere/styles.css";
app.use(Ecosphere);

<EcoButton variant="primary">Save</EcoButton>
<EcoTextField v-model="name" label="Name" />`;

const afterReact = `// react-ecosphere has no 0.x: it starts at 1.1 with the same API as vue-ecosphere
import "react-ecosphere/styles.css";
import { EcoButton, EcoTextField } from "react-ecosphere";

<EcoButton variant="primary">Save</EcoButton>
<EcoTextField value={name} onChange={setName} label="Name" />`;

const theming = `/* Theming: override tokens after the stylesheet */
:root {
  --accent: #1d57a6;
  --accent-hover: #16468a;
  --app-canvas: #f6f7f9;
}`;
</script>

<template>
	<DocPage
		group="Get started"
		title="Migrating from 0.x"
		summary="Version 1.0 is a clean break. The components were rebuilt on the Ecosphere design system: new names, new props, a bundled stylesheet and fonts, and one blue-on-slate theme."
	>
		<EcoNotice
			v-if="framework === 'react'"
			tone="info"
			title="This page is about vue-ecosphere 0.x."
			text="react-ecosphere started at 1.1, so there is nothing to migrate from. Moving a React app from another kit works the same way: map each component with the table below, then replace colours and fonts with tokens."
			style="margin-bottom: var(--gap-section)"
		/>

		<DemoBlock
			title="Before and after"
			description="The same app setup in 0.x and in 1.0. Open the code to compare them."
			:code="before + '\n\n' + after"
			:react="afterReact"
		>
			<p class="body" style="margin: 0">
				Register the plugin as before, import the stylesheet once, and rename tags from
				<code class="doc-code-inline">v-eco-*</code> to <code class="doc-code-inline">Eco*</code>.
			</p>
		</DemoBlock>

		<section class="demo">
			<h2 class="display-3 demo__t">Component map</h2>
			<p class="body demo__d">Every 0.x component and what replaces it.</p>
			<div class="tablewrap">
				<table class="table table--compact">
					<thead>
						<tr>
							<th scope="col">0.x</th>
							<th scope="col">1.0</th>
							<th scope="col">Notes</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="r in rows" :key="r.old">
							<td><code class="doc-code-inline">{{ r.old }}</code></td>
							<td><code class="doc-code-inline">{{ r.next }}</code></td>
							<td>{{ r.note }}</td>
						</tr>
					</tbody>
				</table>
			</div>
		</section>

		<DemoBlock
			title="Theming"
			description="The $ecosphere.theming helpers (setTheme, setColors) and the dark theme are gone: the system ships one theme. Every value is a CSS custom property, so override tokens in your own stylesheet."
			:code="theming"
			:react="theming"
		>
			<p class="body" style="margin: 0">See Foundations → Colors for every token and what uses it.</p>
		</DemoBlock>
	</DocPage>
</template>
