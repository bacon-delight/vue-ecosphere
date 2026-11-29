<script setup lang="ts">
import { EcoEmptyState } from "vue-ecosphere";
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

const none = `<EcoEmptyState
  icon="search-line"
  text="Three filters are active. Clearing the narrowest one usually brings results back."
  action-label="Clear filters"
  action-icon="refresh-line"
  @action="clearFilters"
>
  <template #title>No matches for <em>that filter</em>.</template>
</EcoEmptyState>`;

const rows = [
	{ name: "icon", type: "string", default: '"inbox-line"', description: "RemixIcon in the round well." },
	{ name: "title", type: "string", description: "Headline. Use the title slot for the one em that carries the accent." },
	{ name: "text", type: "string", description: "The help line: what will fill the space, or what to change. The default slot overrides it." },
	{ name: "actionLabel", type: "string", description: "Label of the one primary button. The action slot replaces the button." },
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

		<DemoBlock title="No results" description="Empty because a filter emptied it: different copy, and a different button." :code="none" column>
			<EcoEmptyState
				icon="search-line"
				text="Three filters are active. Clearing the narrowest one usually brings results back."
				action-label="Clear filters"
				action-icon="refresh-line"
			>
				<template #title>No matches for <em>that filter</em>.</template>
			</EcoEmptyState>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
