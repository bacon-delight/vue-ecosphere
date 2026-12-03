<script setup lang="ts">
import { EcoButton } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";

const differences: { topic: string; ant: string; eco: string }[] = [
	{ topic: "Frameworks", ant: "Ant Design Vue for Vue; Ant Design for React, with its own API.", eco: "vue-ecosphere and react-ecosphere: the same components, props and markup, one stylesheet." },
	{ topic: "Theming", ant: "A ConfigProvider and a JavaScript theme object.", eco: "Plain CSS custom properties. Override a token in your stylesheet; set data-theme=\"dark\" (or \"auto\") for the dark theme." },
	{ topic: "Scope", ant: "A very wide catalogue (cascader, transfer, mentions, rate, slider…).", eco: "A focused set for data-heavy apps: data tables, tree tables, charts, forms, overlays and an app shell." },
	{ topic: "Charts", ant: "A separate library (Ant Design Charts).", eco: "Built in: bar, line, area, donut, pie, radar, diverging and step-line charts in the same look." },
	{ topic: "Forms", ant: "a-form with rules and a-form-item wrappers.", eco: "Each field carries label, required, hint and error; you validate in the view." },
	{ topic: "AI agents", ant: "—", eco: "An agent skill teaches Claude Code, Codex and Gemini CLI the API of the release you run, and a second skill migrates Ant Design apps." },
];

const rows: { ant: string; eco: string }[] = [
	{ ant: "a-button", eco: "EcoButton (variant: primary, secondary, tertiary, danger)" },
	{ ant: "a-input / a-input-password", eco: "EcoTextField" },
	{ ant: "a-input-search", eco: "EcoSearchField" },
	{ ant: "a-input-number", eco: "EcoNumberField" },
	{ ant: "a-textarea", eco: "EcoTextarea" },
	{ ant: "a-select", eco: "EcoSelect" },
	{ ant: "a-checkbox / a-checkbox-group", eco: "EcoCheckbox / EcoCheckboxGroup" },
	{ ant: "a-switch", eco: "EcoSwitch" },
	{ ant: "a-radio-group (buttons)", eco: "EcoSegmented" },
	{ ant: "a-date-picker / a-time-picker", eco: "EcoDatePicker / EcoTimePicker" },
	{ ant: "a-upload", eco: "EcoFileUpload" },
	{ ant: "a-table", eco: "EcoDataTable (or EcoTable for a static table)" },
	{ ant: "tree a-table / a-tree", eco: "EcoTreeTable / EcoTreeView" },
	{ ant: "a-modal / Modal.confirm", eco: "EcoDialog / useConfirm" },
	{ ant: "a-drawer", eco: "EcoDrawer" },
	{ ant: "message / notification", eco: "useToast with EcoToaster" },
	{ ant: "a-alert / a-result / a-empty", eco: "EcoNotice / EcoEmptyState" },
	{ ant: "a-tooltip", eco: "EcoTooltip" },
	{ ant: "a-dropdown + a-menu", eco: "EcoMenu (or EcoSplitButton)" },
	{ ant: "a-tabs", eco: "EcoTabs" },
	{ ant: "a-steps", eco: "EcoProgressSteps" },
	{ ant: "a-pagination", eco: "EcoPagination" },
	{ ant: "a-layout + a-menu (inline)", eco: "EcoAppShell with EcoNavItem and EcoNavSection" },
	{ ant: "a-card / a-collapse", eco: "EcoCard / EcoDisclosure" },
	{ ant: "a-tag / a-badge", eco: "EcoTag / EcoBadge" },
	{ ant: "a-statistic / a-progress", eco: "EcoKpi or EcoStat / EcoMeter" },
	{ ant: "a-skeleton / a-spin", eco: "EcoSkeleton / EcoSpinner" },
];

const before = `<a-button type="primary" danger @click="remove">Delete</a-button>
<a-input v-model:value="name" placeholder="Full name" />
<a-modal v-model:open="open" title="Delete report?" ok-text="Delete report" @ok="remove" />`;
const after = `<EcoButton variant="danger" @click="remove">Delete report</EcoButton>
<EcoTextField v-model="name" label="Full name" />
<EcoDialog v-model:open="open" title="Delete report?" confirm-label="Delete report" danger @confirm="remove" />`;
const afterReact = `<EcoButton variant="danger" onClick={remove}>Delete report</EcoButton>
<EcoTextField value={name} onChange={setName} label="Full name" />
<EcoDialog open={open} onOpenChange={setOpen} title="Delete report?" confirmLabel="Delete report" danger onConfirm={remove} />`;
const skill = `# Claude Code
/plugin marketplace add bacon-delight/ecosphere-skill
/plugin install ecosphere --marketplace bacon-delight/ecosphere-skill
# then ask: "Migrate this app from Ant Design Vue to Ecosphere"`;
</script>

<template>
	<DocPage
		group="Compare"
		title="An Ant Design alternative for Vue and React"
		summary="Ecosphere is an open-source design system for data-heavy Vue 3 and React apps. If you use Ant Design Vue or Ant Design, this page shows how the two differ and what replaces each component."
	>
		<section class="demo">
			<h2 class="display-3 demo__t">How they differ</h2>
			<div class="tablewrap">
				<table class="table table--compact">
					<thead>
						<tr><th scope="col"></th><th scope="col">Ant Design</th><th scope="col">Ecosphere</th></tr>
					</thead>
					<tbody>
						<tr v-for="d in differences" :key="d.topic">
							<th scope="row">{{ d.topic }}</th>
							<td>{{ d.ant }}</td>
							<td>{{ d.eco }}</td>
						</tr>
					</tbody>
				</table>
			</div>
		</section>

		<DemoBlock
			title="The same screen, before and after"
			description="Ecosphere fields carry their own label; a destructive dialog names the consequence on its button."
			:code="after"
			:react="afterReact"
		>
			<EcoButton variant="danger" icon="delete-bin-line">Delete report</EcoButton>
		</DemoBlock>

		<section class="demo">
			<h2 class="display-3 demo__t">Component map</h2>
			<p class="body demo__d">What replaces each Ant Design component. The same names work in Vue and React.</p>
			<div class="tablewrap">
				<table class="table table--compact">
					<thead>
						<tr><th scope="col">Ant Design</th><th scope="col">Ecosphere</th></tr>
					</thead>
					<tbody>
						<tr v-for="r in rows" :key="r.ant">
							<td><code class="doc-code-inline">{{ r.ant }}</code></td>
							<td>{{ r.eco }}</td>
						</tr>
					</tbody>
				</table>
			</div>
		</section>

		<DemoBlock
			title="Let an agent do the move"
			description="The ecosphere-migrate skill walks an AI coding agent through an Ant Design app view by view, with this map and the prop translations. Ant Design code for comparison:"
			:code="before + '\n\n' + skill"
			:react="skill"
		>
			<p class="body" style="margin: 0">
				Install the Ecosphere skill, then ask your agent to migrate the app. See
				<RouterLink to="/docs/guide/ai-agents">AI agents</RouterLink> for Codex, Gemini CLI and other agents.
			</p>
		</DemoBlock>
	</DocPage>
</template>
