<script setup lang="ts">
import { ref } from "vue";
import { EcoSearchField } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const q = ref("");
const searched = ref("");
const f = ref("");
const filterOn = ref(false);

const page = `<EcoSearchField v-model="q" placeholder="Search requests, owners, or destinations"
  label="Search requests" @search="(v) => (searched = v)" />`;
const pageReact = `const [q, setQ] = useState("");
const [searched, setSearched] = useState("");

<EcoSearchField value={q} onChange={setQ} placeholder="Search requests, owners, or destinations"
  label="Search requests" onSearch={setSearched} />`;

const finder = `<EcoSearchField v-model="f" variant="finder" placeholder="Filter requests"
  label="Filter requests" filter-label="Filter requests" :filter-active="filterOn"
  @filter="filterOn = !filterOn" />`;
const finderReact = `const [f, setF] = useState("");
const [filterOn, setFilterOn] = useState(false);

<EcoSearchField value={f} onChange={setF} variant="finder" placeholder="Filter requests"
  label="Filter requests" filterLabel="Filter requests" filterActive={filterOn}
  onFilter={() => setFilterOn((on) => !on)} />`;

const rows = [
	{ name: "v-model", type: "string", default: '""', description: "The query. The clear button shows only while it has a value (has-value)." },
	{ name: "variant", type: '"search" | "finder"', default: '"search"', description: "Full-width page bar, or the compact toolbar finder." },
	{ name: "placeholder", type: "string", description: "What can be searched." },
	{ name: "label", type: "string", description: "Accessible name; falls back to the placeholder." },
	{ name: "clearLabel", type: "string", default: '"Clear search"', description: "Name and tooltip of the clear button." },
	{ name: "filter", type: "boolean", default: "true", description: "Finder only: show the filter button (filb)." },
	{ name: "filterActive / filterOpen", type: "boolean", default: "false", description: "Finder only: a filter is applied (is-on) / its menu is open." },
	{ name: "filterLabel", type: "string", default: '"Filter"', description: "Accessible name of the filter button." },
	{ name: "@search", type: "(value: string) => void", description: "Enter in the field." },
	{ name: "@clear / @filter", type: "() => void", description: "Clear button (or Escape) / filter button." },
	{ name: "#filter", type: "slot", description: "Replace the filter button, e.g. with a menu trigger.", react: { name: "filterButton", type: "ReactNode" } },
	{
		name: "attributes",
		type: "id, role, aria-*, listeners",
		description:
			"Go to the <input> (class and style stay on the wrapper), so it can be a combobox's input. A keydown handler you pass runs first; preventDefault() keeps Enter or Escape for you.",
	},
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Search field"
		summary="The page search bar and the compact finder with its filter."
		:components="['EcoSearchField']"
	>
		<DemoBlock
			title="Page search"
			description="Type and press Enter; Escape or the clear button empties it."
			:code="page" :react="pageReact"
			column
		>
			<EcoSearchField
				v-model="q"
				placeholder="Search requests, owners, or destinations"
				label="Search requests"
				@search="(v: string) => (searched = v)"
			/>
			<p class="caption">Last search: <code class="doc-code-inline">{{ JSON.stringify(searched) }}</code></p>
		</DemoBlock>

		<DemoBlock title="Finder" description="Sits inside a toolbar and carries its own filter button." :code="finder" :react="finderReact" column>
			<div style="width: 243px; max-width: 100%; display: flex">
				<EcoSearchField
					v-model="f"
					variant="finder"
					placeholder="Filter requests"
					label="Filter requests"
					filter-label="Filter requests"
					:filter-active="filterOn"
					@filter="filterOn = !filterOn"
				/>
			</div>
			<p class="caption">Filter applied: <code class="doc-code-inline">{{ filterOn }}</code></p>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
