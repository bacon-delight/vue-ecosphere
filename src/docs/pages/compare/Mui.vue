<script setup lang="ts">
import { EcoButton } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";

const differences: { topic: string; mui: string; eco: string }[] = [
	{ topic: "Frameworks", mui: "React only.", eco: "React (react-ecosphere) and Vue 3 (vue-ecosphere), with the same components, props and markup." },
	{ topic: "Styling", mui: "Emotion (CSS-in-JS), a ThemeProvider and the sx prop.", eco: "One plain stylesheet and CSS custom properties. No runtime styling and no provider; data-theme=\"dark\" switches the theme." },
	{ topic: "Look", mui: "Material Design, themed to your brand.", eco: "Its own calm, blue-on-slate look, made for dense screens of tables, charts and forms." },
	{ topic: "Data grid and charts", mui: "MUI X: a separate package, with some features in paid plans.", eco: "EcoDataTable, EcoTreeTable and the charts are in the MIT package." },
	{ topic: "Server rendering", mui: "Supported with Emotion's setup.", eco: "Every component renders on the server; overlays mount after hydration. Works with Next.js Server Components." },
	{ topic: "AI agents", mui: "—", eco: "An agent skill teaches Claude Code, Codex and Gemini CLI the real props of the release you run." },
];

const rows: { mui: string; eco: string }[] = [
	{ mui: "Button / LoadingButton", eco: "EcoButton (variant, loading)" },
	{ mui: "IconButton", eco: "EcoIconButton" },
	{ mui: "ButtonGroup with a menu", eco: "EcoSplitButton" },
	{ mui: "TextField", eco: "EcoTextField, EcoEmailField, EcoNumberField, EcoTextarea" },
	{ mui: "Select / Autocomplete", eco: "EcoSelect" },
	{ mui: "Checkbox / FormGroup", eco: "EcoCheckbox / EcoCheckboxGroup" },
	{ mui: "Switch", eco: "EcoSwitch" },
	{ mui: "ToggleButtonGroup", eco: "EcoSegmented" },
	{ mui: "Chip (choices)", eco: "EcoChoicePills or EcoFilterChips" },
	{ mui: "DatePicker / TimePicker (MUI X)", eco: "EcoDatePicker / EcoTimePicker" },
	{ mui: "DataGrid (MUI X) / Table", eco: "EcoDataTable / EcoTable" },
	{ mui: "TreeView (MUI X)", eco: "EcoTreeView, EcoTreeTable" },
	{ mui: "Dialog", eco: "EcoDialog, or useConfirm for a yes/no" },
	{ mui: "Drawer", eco: "EcoDrawer" },
	{ mui: "Snackbar", eco: "useToast with EcoToaster" },
	{ mui: "Alert", eco: "EcoNotice" },
	{ mui: "Tooltip", eco: "EcoTooltip" },
	{ mui: "Menu", eco: "EcoMenu" },
	{ mui: "Tabs", eco: "EcoTabs" },
	{ mui: "Stepper", eco: "EcoProgressSteps" },
	{ mui: "Pagination", eco: "EcoPagination" },
	{ mui: "AppBar + Drawer navigation", eco: "EcoAppShell with EcoNavItem" },
	{ mui: "Card / Accordion", eco: "EcoCard / EcoDisclosure" },
	{ mui: "Avatar / Badge / Chip (label)", eco: "EcoAvatar / EcoBadge / EcoTag" },
	{ mui: "LinearProgress / CircularProgress", eco: "EcoMeter / EcoSpinner" },
	{ mui: "Skeleton", eco: "EcoSkeleton" },
	{ mui: "Charts (MUI X)", eco: "EcoBarChart, EcoLineChart, EcoAreaChart, EcoDonutChart…" },
];

const react = `import "react-ecosphere/styles.css";
import { EcoButton, EcoTextField, EcoDialog } from "react-ecosphere";

// MUI: <Button variant="contained" color="error" onClick={remove}>Delete</Button>
<EcoButton variant="danger" onClick={remove}>Delete report</EcoButton>

// MUI: <TextField label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
<EcoTextField label="Full name" value={name} onChange={setName} />

// MUI: <Dialog open={open} onClose={close}>…</Dialog>
<EcoDialog open={open} onOpenChange={setOpen} title="Delete report?" confirmLabel="Delete report" danger onConfirm={remove} />`;
const vue = `<!-- The same components in Vue 3 -->
<EcoButton variant="danger" @click="remove">Delete report</EcoButton>
<EcoTextField v-model="name" label="Full name" />
<EcoDialog v-model:open="open" title="Delete report?" confirm-label="Delete report" danger @confirm="remove" />`;
</script>

<template>
	<DocPage
		group="Compare"
		title="A MUI alternative for React (and Vue)"
		summary="Ecosphere is an open-source React and Vue 3 component library for data-heavy apps: plain CSS tokens instead of CSS-in-JS, with the data table and charts included. This page compares it with MUI and maps each component."
	>
		<section class="demo">
			<h2 class="display-3 demo__t">How they differ</h2>
			<div class="tablewrap">
				<table class="table table--compact">
					<thead>
						<tr><th scope="col"></th><th scope="col">MUI</th><th scope="col">Ecosphere</th></tr>
					</thead>
					<tbody>
						<tr v-for="d in differences" :key="d.topic">
							<th scope="row">{{ d.topic }}</th>
							<td>{{ d.mui }}</td>
							<td>{{ d.eco }}</td>
						</tr>
					</tbody>
				</table>
			</div>
		</section>

		<DemoBlock
			title="From MUI to Ecosphere"
			description="Change handlers receive the value, not the event; a destructive dialog names the consequence on its button."
			:code="vue"
			:react="react"
		>
			<EcoButton variant="danger" icon="delete-bin-line">Delete report</EcoButton>
		</DemoBlock>

		<section class="demo">
			<h2 class="display-3 demo__t">Component map</h2>
			<p class="body demo__d">What replaces each MUI component.</p>
			<div class="tablewrap">
				<table class="table table--compact">
					<thead>
						<tr><th scope="col">MUI</th><th scope="col">Ecosphere</th></tr>
					</thead>
					<tbody>
						<tr v-for="r in rows" :key="r.mui">
							<td><code class="doc-code-inline">{{ r.mui }}</code></td>
							<td>{{ r.eco }}</td>
						</tr>
					</tbody>
				</table>
			</div>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">Get started</h2>
			<p class="body demo__d">
				<RouterLink to="/docs/guide/react">Using React</RouterLink> covers setup, server rendering and how the
				API maps from the Vue docs. Coding agents can learn the library with the
				<RouterLink to="/docs/guide/ai-agents">Ecosphere skill</RouterLink>.
			</p>
		</section>
	</DocPage>
</template>
