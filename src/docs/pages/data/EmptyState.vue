<script setup lang="ts">
import { EcoCard, EcoEmptyState } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const first = `<EcoEmptyState
  icon="inbox-line"
  text="This list fills in as records arrive. You can also add the first one by hand."
  action-label="Add a record"
  action-icon="add-line"
  @action="addRecord"
>
  <template #title>Nothing here <em>yet</em>.</template>
</EcoEmptyState>`;
const firstReact = `<EcoEmptyState
  icon="inbox-line"
  title={<>Nothing here <em>yet</em>.</>}
  text="This list fills in as records arrive. You can also add the first one by hand."
  actionLabel="Add a record"
  actionIcon="add-line"
  onAction={addRecord}
/>`;

const none = `<EcoEmptyState
  icon="search-line"
  text="Three filters are active. Clearing the narrowest one usually brings results back."
  action-label="Clear filters"
  action-icon="refresh-line"
  @action="clearFilters"
>
  <template #title>No matches for <em>that filter</em>.</template>
</EcoEmptyState>`;
const noneReact = `<EcoEmptyState
  icon="search-line"
  title={<>No matches for <em>that filter</em>.</>}
  text="Three filters are active. Clearing the narrowest one usually brings results back."
  actionLabel="Clear filters"
  actionIcon="refresh-line"
  onAction={clearFilters}
/>`;

const inCard = `<EcoCard title="Invoices">
  <EcoEmptyState
    icon="file-list-3-line"
    title="No invoices yet"
    text="Invoices appear here after the first billing run."
  />
</EcoCard>`;
const inCardReact = `<EcoCard title="Invoices">
  <EcoEmptyState
    icon="file-list-3-line"
    title="No invoices yet"
    text="Invoices appear here after the first billing run."
  />
</EcoCard>`;

const rows = [
	{ name: "icon", type: "string", default: '"inbox-line"', description: "RemixIcon in the round well." },
	{ name: "title", type: "string", description: "Headline. Use the title slot for the one em that carries the accent.", react: { type: "ReactNode", description: "Headline: text, or a node for the one em that carries the accent." } },
	{ name: "text", type: "string", description: "The help line: what will fill the space, or what to change. The default slot overrides it.", react: { description: "The help line: what will fill the space, or what to change. Children override it." } },
	{ name: "actionLabel", type: "string", description: "Label of the one primary button. The action slot replaces the button." , react: { description: "Label of the one primary button. The action prop (a ReactNode) replaces the button." } },
	{ name: "actionIcon", type: "string", description: "Leading icon on the button." },
	{ name: "as", type: '"h2" | "h3" | "h4"', default: '"h2"', description: "Heading level of the headline." },
	{ name: "@action", type: "(e: MouseEvent)", description: "The primary button was pressed." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Empty state"
		summary="Icon, display headline, one line of help, one primary."
		:components="['EcoEmptyState']"
	>
		<DemoBlock
			title="First run"
			description="Empty because nothing exists yet. Never “No data available”, which tells the user nothing they cannot already see."
			:code="first"
			:react="firstReact"
			column
		>
			<EcoEmptyState
				icon="inbox-line"
				text="This list fills in as records arrive. You can also add the first one by hand."
				action-label="Add a record"
				action-icon="add-line"
			>
				<template #title>Nothing here <em>yet</em>.</template>
			</EcoEmptyState>
		</DemoBlock>

		<DemoBlock title="No results" description="Empty because a filter emptied it: different copy, and a different button." :code="none" :react="noneReact" column>
			<EcoEmptyState
				icon="search-line"
				text="Three filters are active. Clearing the narrowest one usually brings results back."
				action-label="Clear filters"
				action-icon="refresh-line"
			>
				<template #title>No matches for <em>that filter</em>.</template>
			</EcoEmptyState>
		</DemoBlock>

		<DemoBlock
			title="In a card or a data table"
			description="Inside a card body or a data table the empty state is compact: less air, a smaller well and an 18px headline, so it never outranks the title of the frame that holds it."
			:code="inCard"
			:react="inCardReact"
			canvas
		>
			<div style="max-width: 420px; width: 100%">
				<EcoCard title="Invoices">
					<EcoEmptyState icon="file-list-3-line" title="No invoices yet" text="Invoices appear here after the first billing run." />
				</EcoCard>
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
