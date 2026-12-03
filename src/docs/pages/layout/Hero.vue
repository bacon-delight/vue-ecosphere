<script setup lang="ts">
import { EcoButton, EcoHero, EcoHeroPanelRow } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const reminders = [
	{ initials: "CR", name: "Certificate renewal", hint: "api.internal · 6 days" },
	{ initials: "UR", name: "Unassigned reports", hint: "14 items · no owner" },
	{ initials: "SF", name: "Stale feature flags", hint: "9 flags · 90 days" },
];

const code = `<EcoHero
  eyebrow="Saturday, 8 August"
  :count="14"
  unit="requests"
  line="are waiting on"
  highlight="an owner"
  sub="Ordered by how long they have been open. Four have been waiting more than a week."
  :panel-count="6"
  panel-label="Reminders due"
>
  <template #cta>
    <EcoButton variant="onfill" icon-end="arrow-right-line">Assign them</EcoButton>
    <EcoButton variant="ghostfill">View all requests</EcoButton>
  </template>
  <template #panel>
    <EcoHeroPanelRow initials="CR" name="Certificate renewal" hint="api.internal · 6 days" />
    <EcoHeroPanelRow initials="UR" name="Unassigned reports" hint="14 items · no owner" />
    <EcoHeroPanelRow initials="SF" name="Stale feature flags" hint="9 flags · 90 days" />
  </template>
  <template #panel-foot>
    <EcoButton variant="ghostfill" size="sm" wide>View all reminders</EcoButton>
  </template>
</EcoHero>`;
const codeReact = `<EcoHero
  eyebrow="Saturday, 8 August"
  count={14}
  unit="requests"
  line="are waiting on"
  highlight="an owner"
  sub="Ordered by how long they have been open. Four have been waiting more than a week."
  panelCount={6}
  panelLabel="Reminders due"
  cta={
    <>
      <EcoButton variant="onfill" iconEnd="arrow-right-line">Assign them</EcoButton>
      <EcoButton variant="ghostfill">View all requests</EcoButton>
    </>
  }
  panel={
    <>
      <EcoHeroPanelRow initials="CR" name="Certificate renewal" hint="api.internal · 6 days" />
      <EcoHeroPanelRow initials="UR" name="Unassigned reports" hint="14 items · no owner" />
      <EcoHeroPanelRow initials="SF" name="Stale feature flags" hint="9 flags · 90 days" />
    </>
  }
  panelFoot={<EcoButton variant="ghostfill" size="sm" wide>View all reminders</EcoButton>}
/>`;

const rows = [
	{ name: "eyebrow", type: "string", description: "On-fill eyebrow, usually the date.", react: { type: "ReactNode" } },
	{ name: "count / unit", type: "number | string / string", description: "The figure and its unit (hero__n, hero__unit)." },
	{ name: "line", type: "string", description: "The line under the count, before the highlighted part.", react: { type: "ReactNode", description: "The line under the count, before the highlighted part. A node, with highlight and lineEnd unset, writes the whole line." } },
	{ name: "highlight", type: "string", description: "The words set in white (hi)." },
	{ name: "lineEnd", type: "string", description: "Text after the highlighted part. Or write the whole line in the #line slot.", react: { description: "Text after the highlighted part. Or pass the whole line as a node in line." } },
	{ name: "sub", type: "string", description: "One or two sentences under the line.", react: { type: "ReactNode" } },
	{ name: "as", type: '"h1" | "h2" | "p"', default: '"h1"', description: "Element for the line." },
	{ name: "panelCount / panelLabel", type: "number | string / string", description: "Head of the glass side panel." },
	{ name: "#cta", type: "slot", description: "On-fill buttons: onfill and ghostfill only.", react: { name: "cta", type: "ReactNode" } },
	{ name: "#panel / #panel-foot", type: "slot", description: "Panel rows (EcoHeroPanelRow) and a footer action.", react: { name: "panel / panelFoot", type: "ReactNode" } },
	{ name: "EcoHeroPanelRow", type: "name, hint?, initials?, href?", description: "One follow-up row (prow); emits click. Initials derive from the name.", react: { type: "name, hint?, initials?, href?, onClick?", description: "One follow-up row (prow): a button, or a link with href. Initials derive from the name." } },
];
</script>

<template>
	<DocPage
		group="Layout"
		title="Hero"
		summary="The dashboard moment: gradient wash with noise, a count, on-fill CTAs and a glass follow-ups panel."
		:components="['EcoHero', 'EcoHeroPanelRow']"
	>
		<DemoBlock
			title="Hero"
			description="One gradient wash per screen, and never behind data. The key words of the line are set in white; the rest stays at 70%."
			:code="code"
			:react="codeReact"
			column
			canvas
		>
			<EcoHero
				eyebrow="Saturday, 8 August"
				:count="14"
				unit="requests"
				line="are waiting on"
				highlight="an owner"
				sub="Ordered by how long they have been open. Four have been waiting more than a week."
				:panel-count="6"
				panel-label="Reminders due"
				as="p"
			>
				<template #cta>
					<EcoButton variant="onfill" icon-end="arrow-right-line">Assign them</EcoButton>
					<EcoButton variant="ghostfill">View all requests</EcoButton>
				</template>
				<template #panel>
					<EcoHeroPanelRow v-for="r in reminders" :key="r.name" :initials="r.initials" :name="r.name" :hint="r.hint" />
				</template>
				<template #panel-foot>
					<EcoButton variant="ghostfill" size="sm" wide>View all reminders</EcoButton>
				</template>
			</EcoHero>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
