<script setup lang="ts">
import { computed, ref } from "vue";
import { EcoFilterChips, type EcoFilter, type EcoFilterValues } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const owners = [
	"Adam Woods",
	"Amara Osei",
	"Daniel Okafor",
	"Elena Petrova",
	"Felipe Alfaro",
	"Grace Kim",
	"Hana Sato",
	"Kiara Casmer",
	"Leo Martins",
	"Mira Lindqvist",
	"Noah Brennan",
	"Priya Raman",
	"Sofia Reyes",
	"Tomás Vidal",
].map((n) => ({ label: n, value: n }));

const filters: EcoFilter[] = [
	{
		key: "status",
		label: "Status",
		options: ["Pending", "Blocked", "In review", "Approved", "Draft", "Closed"].map((s) => ({ label: s, value: s })),
		noun: "statuses",
	},
	{
		key: "destination",
		label: "Destination",
		options: [
			{ label: "Analytics warehouse", value: "aw" },
			{ label: "eu-west-1 read replica", value: "rr" },
			{ label: "Primary cluster", value: "pc" },
			{ label: "Cold storage", value: "cs" },
		],
		noun: "destinations",
	},
	{ key: "seats", label: "Seats", kind: "range" },
	{ key: "owner", label: "Owner", options: owners, noun: "owners" },
	{ key: "reference", label: "Reference", kind: "exact", hint: "Enter one exact value. Case and spaces count." },
	{ key: "age", label: "Age (days)", kind: "range" },
];

const values = ref<EcoFilterValues>({
	status: ["Pending", "Blocked", "In review", "Approved"],
	destination: ["aw", "rr"],
	seats: { min: 10, max: 50 },
});

const applyFilters: EcoFilter[] = [
	{
		key: "status",
		label: "Status",
		apply: true,
		options: ["Pending", "Blocked", "In review", "Approved", "Draft", "Closed"].map((s) => ({ label: s, value: s })),
	},
	{ key: "owner", label: "Owner", options: owners, noun: "owners" },
];
const applyValues = ref<EcoFilterValues>({ owner: ["Grace Kim", "Kiara Casmer"] });

const json = computed(() => JSON.stringify(values.value));

const rowCode = `<script setup lang="ts">
const filters: EcoFilter[] = [
  { key: "status", label: "Status", options: [{ label: "Pending", value: "Pending" }, …] },
  { key: "destination", label: "Destination", options: […], noun: "destinations" },
  { key: "seats", label: "Seats", kind: "range" },
  { key: "owner", label: "Owner", options: owners, noun: "owners" },  // > 10 → search
  { key: "reference", label: "Reference", kind: "exact", hint: "Enter one exact value. Case and spaces count." },
  { key: "age", label: "Age (days)", kind: "range" },
];
const values = ref({ status: ["Pending", "Blocked", "In review", "Approved"], seats: { min: 10, max: 50 } });
<` + `/script>

<EcoFilterChips v-model="values" :filters="filters" label="Filter requests" />`;
const rowCodeReact = `const filters: EcoFilter[] = [
  { key: "status", label: "Status", options: [{ label: "Pending", value: "Pending" }, …] },
  { key: "destination", label: "Destination", options: […], noun: "destinations" },
  { key: "seats", label: "Seats", kind: "range" },
  { key: "owner", label: "Owner", options: owners, noun: "owners" },  // > 10 → search
  { key: "reference", label: "Reference", kind: "exact", hint: "Enter one exact value. Case and spaces count." },
  { key: "age", label: "Age (days)", kind: "range" },
];
const [values, setValues] = useState<EcoFilterValues>({ status: ["Pending", "Blocked", "In review", "Approved"], seats: { min: 10, max: 50 } });

<EcoFilterChips value={values} onChange={setValues} filters={filters} label="Filter requests" />`;

const applyCode = `<EcoFilterChips v-model="values" :filters="[
  { key: 'status', label: 'Status', apply: true, options: [...] },
  { key: 'owner', label: 'Owner', options: owners, noun: 'owners' },
]" />`;
const applyCodeReact = `<EcoFilterChips
  value={values}
  onChange={setValues}
  filters={[
    { key: "status", label: "Status", apply: true, options: [...] },
    { key: "owner", label: "Owner", options: owners, noun: "owners" },
  ]}
/>`;

const rows = [
	{ name: "filters", type: "EcoFilter[]", description: "{ key, label, kind?: 'options' | 'range' | 'exact', options?, noun?, apply?, hint? }, in the table's column order." },
	{ name: "v-model", type: "Record<string, (string|number)[] | { min, max } | string>", default: "{}", description: "Current values by filter key; a cleared filter is removed." },
	{ name: "label", type: "string", default: '"Filters"', description: "Accessible name of the row (role=group)." },
	{ name: "clearAllLabel", type: "string", default: '"Clear filters"', description: "The link after the last chip, shown only while something is filtered." },
	{ name: "@change", type: "(key, value) => void", description: "One filter changed.", react: { name: "onFilterChange", description: "One filter changed (onChange carries every value)." } },
];
</script>

<template>
	<DocPage
		group="Navigation"
		title="Filter chips"
		summary="One chip per filterable column, each opening its own menu: a checklist of options, a minimum and maximum, or one exact value."
		:components="['EcoFilterChips']"
	>
		<DemoBlock
			title="Filter row"
			description="Open a chip: Status and Destination apply as each box is ticked; Owner has more than ten options, so it searches; Seats and Age take a range (try a minimum above the maximum); Reference takes one exact value."
			:code="rowCode"
			:react="rowCodeReact"
			column
		>
			<div style="min-height: 520px">
				<EcoFilterChips style="margin-top: 0" v-model="values" :filters="filters" label="Filter requests" />
				<p class="caption" style="margin-top: 16px; color: var(--text-secondary)"><code class="doc-code-inline">{{ json }}</code></p>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Multi-select with Apply"
			description="Add Apply only where each change costs a slow reload, and keep Clear all beside it."
			:code="applyCode"
			:react="applyCodeReact"
			column
		>
			<div style="min-height: 380px">
				<EcoFilterChips style="margin-top: 0" v-model="applyValues" :filters="applyFilters" />
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
