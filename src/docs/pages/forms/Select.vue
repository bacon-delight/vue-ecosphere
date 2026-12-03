<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import { EcoSelect } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const regions = [
	{ label: "North America", value: "na" },
	{ label: "South America", value: "sa" },
	{ label: "Europe", value: "eu" },
	{ label: "Asia Pacific", value: "apac" },
];
const owners = [
	{ label: "Kiara Casmer", value: "kiara" },
	{ label: "Priya Nair", value: "priya" },
	{ label: "Alex Jordan", value: "alex" },
];
const sites = [
	{ label: "Amsterdam · 6 bays", value: "ams" },
	{ label: "Dublin · 3 bays", value: "dub" },
	{ label: "Leeds · 5 bays", value: "lds" },
	{ label: "Lisbon · 4 bays", value: "lis" },
	{ label: "Lyon", value: "lyo", disabled: true, hint: "Closed for refit" },
	{ label: "Rotterdam · 8 bays", value: "rtm" },
];
const periods = [
	{ label: "Last 30 days", value: "30d" },
	{ label: "Last 90 days", value: "90d" },
	{ label: "This year", value: "ytd" },
	{ label: "All time", value: "all" },
];
const terms = [
	{ label: "Monthly", value: "monthly" },
	{ label: "Yearly", value: "yearly" },
];

const people = [
	{ label: "Adam Woods", value: "adam", hint: "Platform" },
	{ label: "Alex Jordan", value: "alex", hint: "Support" },
	{ label: "Daniel Okafor", value: "daniel", hint: "Platform" },
	{ label: "Elena Petrova", value: "elena", hint: "Analytics" },
	{ label: "Felipe Alfaro", value: "felipe", hint: "Security" },
	{ label: "Grace Kim", value: "grace", hint: "Security" },
	{ label: "Hana Sato", value: "hana", hint: "Analytics" },
	{ label: "Kiara Casmer", value: "kiara", hint: "Operations" },
	{ label: "Leo Brandt", value: "leo", hint: "Finance" },
	{ label: "Maya Lindqvist", value: "maya", hint: "Support" },
	{ label: "Noah Mensah", value: "noah", hint: "Operations" },
	{ label: "Priya Nair", value: "priya", hint: "Finance" },
	{ label: "Ravi Menon", value: "ravi", hint: "Platform" },
	{ label: "Sofia Romero", value: "sofia", hint: "Support" },
];

// A stand-in for a server: answers a query after a short delay.
const airports = [
	"Amsterdam Schiphol · AMS", "Athens · ATH", "Barcelona El Prat · BCN", "Berlin Brandenburg · BER",
	"Brussels · BRU", "Copenhagen · CPH", "Dublin · DUB", "Frankfurt · FRA", "Geneva · GVA",
	"Helsinki · HEL", "Lisbon · LIS", "London Heathrow · LHR", "Madrid Barajas · MAD", "Milan Malpensa · MXP",
	"Munich · MUC", "Oslo · OSL", "Paris Charles de Gaulle · CDG", "Prague · PRG", "Rome Fiumicino · FCO",
	"Stockholm Arlanda · ARN", "Vienna · VIE", "Warsaw Chopin · WAW", "Zurich · ZRH",
].map((label) => ({ label, value: label.slice(-3) }));
const hub = ref<string | null>(null);
const hubOptions = ref(airports.slice(0, 6));
const hubLoading = ref(false);
let hubTimer: ReturnType<typeof setTimeout> | undefined;
function searchHubs(q: string) {
	clearTimeout(hubTimer);
	hubLoading.value = true;
	hubTimer = setTimeout(() => {
		const n = q.trim().toLowerCase();
		hubOptions.value = n ? airports.filter((a) => a.label.toLowerCase().includes(n)) : airports.slice(0, 6);
		hubLoading.value = false;
	}, 450);
}
onBeforeUnmount(() => clearTimeout(hubTimer));

const region = ref<string | null>("na");
const assignee = ref<string | null>("grace");
const owner = ref<string | null>(null);
const site = ref<string | null>("lis");
const period = ref<string | null>("90d");
const term = ref<string | null>(null);

const closed = `<EcoSelect v-model="region" label="Region" :options="regions" first />`;
const closedReact = `const [region, setRegion] = useState<string | null>("na");

<EcoSelect value={region} onChange={setRegion} label="Region" options={regions} first />`;
const placeholder = `<EcoSelect v-model="owner" label="Owner" required :options="owners"
  placeholder="Choose an owner" hint="The owner gets every reply on this request." first />`;
const placeholderReact = `const [owner, setOwner] = useState<string | null>(null);

<EcoSelect value={owner} onChange={setOwner} label="Owner" required options={owners}
  placeholder="Choose an owner" hint="The owner gets every reply on this request." first />`;
const open = `<EcoSelect v-model="site" label="Site" :options="[
  { label: 'Amsterdam · 6 bays', value: 'ams' },
  …
  { label: 'Lyon', value: 'lyo', disabled: true, hint: 'Closed for refit' },
  { label: 'Rotterdam · 8 bays', value: 'rtm' },
]" first />`;
const openReact = `const [site, setSite] = useState<string | null>("lis");

<EcoSelect value={site} onChange={setSite} label="Site" options={[
  { label: "Amsterdam · 6 bays", value: "ams" },
  …
  { label: "Lyon", value: "lyo", disabled: true, hint: "Closed for refit" },
  { label: "Rotterdam · 8 bays", value: "rtm" },
]} first />`;
const small = `<span id="periodL" class="caption">Period</span>
<EcoSelect v-model="period" size="sm" labelledby="periodL" :options="periods" style="width: 168px" />`;
const smallReact = `const [period, setPeriod] = useState<string | null>("90d");

<span id="periodL" className="caption">Period</span>
<EcoSelect value={period} onChange={setPeriod} size="sm" labelledby="periodL" options={periods} style={{ width: 168 }} />`;
const disabled = `<EcoSelect :model-value="'team'" label="Plan" disabled
  :options="[{ label: 'Team · 25 seats', value: 'team' }]"
  hint="Only an account owner can change the plan." first />`;
const disabledReact = `<EcoSelect value="team" label="Plan" disabled
  options={[{ label: "Team · 25 seats", value: "team" }]}
  hint="Only an account owner can change the plan." first />`;
const invalid = `<EcoSelect v-model="term" label="Billing term" required :options="terms"
  placeholder="Choose a term" :error="term ? undefined : 'Choose a billing term to continue.'" first />`;
const invalidReact = `const [term, setTerm] = useState<string | null>(null);

<EcoSelect value={term} onChange={setTerm} label="Billing term" required options={terms}
  placeholder="Choose a term" error={term ? undefined : "Choose a billing term to continue."} first />`;

const searchable = `<EcoSelect v-model="assignee" label="Assignee" :options="people"
  searchable search-placeholder="Search people or teams" clearable clear-label="Clear assignee"
  placeholder="Choose an assignee" first />`;
const searchableReact = `const [assignee, setAssignee] = useState<string | null>("grace");

<EcoSelect value={assignee} onChange={setAssignee} label="Assignee" options={people}
  searchable searchPlaceholder="Search people or teams" clearable clearLabel="Clear assignee"
  placeholder="Choose an assignee" first />`;
const server = `<EcoSelect v-model="hub" label="Hub airport" :options="hubOptions"
  searchable :filter="false" :loading="hubLoading" @search="searchHubs"
  search-placeholder="Search airports" empty-text="No airport by that name" clearable
  placeholder="Choose an airport" first />

// searchHubs(query): set hubLoading, fetch, then replace hubOptions and clear hubLoading.
// An empty query (the list closed) asks for the default list again.`;
const serverReact = `const [hub, setHub] = useState<string | null>(null);

<EcoSelect value={hub} onChange={setHub} label="Hub airport" options={hubOptions}
  searchable filter={false} loading={hubLoading} onSearch={searchHubs}
  searchPlaceholder="Search airports" emptyText="No airport by that name" clearable
  placeholder="Choose an airport" first />

// searchHubs(query): set hubLoading, fetch, then replace hubOptions and clear hubLoading.
// An empty query (the list closed) asks for the default list again.`;

const rows = [
	{ name: "v-model", type: "string | number | null", default: "null", description: "The chosen option's value." },
	{ name: "v-model:open", type: "boolean", default: "false", description: "Whether the listbox is open." },
	{ name: "options", type: "EcoOption[]", description: "{ label, value, hint?, disabled? } — a disabled option stays listed with a hint saying why." },
	{ name: "placeholder", type: "string", default: '"Choose an option"', description: "Say what to choose (data-placeholder while empty)." },
	{ name: "size", type: '"md" | "sm"', default: '"md"', description: "sm (32px) for toolbars; md inside forms to line up with input." },
	{ name: "labelledby", type: "string", description: "Id of an external label when there is no label prop." },
	{ name: "label / required / hint / error / invalid / first / disabled / id", type: "—", description: "Field props. The error sets aria-invalid on the trigger." },
	{ name: "searchable", type: "boolean", default: "false", description: "A menu__find search box at the top of the open list. It takes focus when the list opens and is the combobox (aria-activedescendant, aria-autocomplete=\"list\"); the trigger stays a button. The query resets when the list closes." },
	{ name: "searchPlaceholder", type: "string", default: '"Search"', description: "Placeholder of the search box." },
	{ name: "filter", type: "boolean | (option, query) => boolean", default: "true", description: "true matches label and hint (case-insensitive); false leaves options as given, for server-side search; or your own test. The query arrives trimmed." },
	{ name: "clearable / clearLabel", type: "boolean / string", default: 'false / "Clear"', description: "A × before the chevron while a value is chosen; it (and Delete or Backspace on the closed trigger) sets the model to null without opening the list. Only where no answer is valid." },
	{ name: "loading / loadingText", type: "boolean / string", default: 'false / "Loading options…"', description: "The open list shows a status row instead of the options; the listbox is aria-busy." },
	{ name: "emptyText", type: "string", default: '"No matches" / "No options"', description: "Shown in menu__empty when nothing is listed: the first default while a query is typed, the second otherwise." },
	{ name: "@search", type: "(query: string)", description: "The query as it is typed, and \"\" when the list closes. Pair with :filter=\"false\" and replace options.", react: { description: "The query as it is typed, and \"\" when the list closes. Pair with filter={false} and replace options." } },
	{ name: "@clear", type: "()", description: "The × or Delete/Backspace cleared the value." },
	{ name: "#value / #option", type: "slot", description: "Custom trigger text / option content.", react: { type: "({ option }) => ReactNode / ({ option, selected }) => ReactNode" } },
	{ name: "Keyboard", type: "—", description: "↑ ↓ Home End move, Enter/Space choose, Escape closes, typing jumps to a match. Searchable: typing on the trigger opens the list and searches; in the box, ↑ ↓ Home End move, Enter chooses, Escape closes and returns focus, Tab closes." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Select"
		summary="A single choice from a short list: a combobox trigger opening a listbox under it."
		:components="['EcoSelect']"
	>
		<DemoBlock title="Closed, with a label" :code="closed" :react="closedReact" column>
			<div style="max-width: 320px; min-height: 240px">
				<EcoSelect v-model="region" label="Region" :options="regions" first />
				<p class="caption" style="margin-top: 12px">Value: <code class="doc-code-inline">{{ JSON.stringify(region) }}</code></p>
			</div>
		</DemoBlock>

		<DemoBlock title="Nothing chosen yet" :code="placeholder" :react="placeholderReact" column>
			<div style="max-width: 320px; min-height: 210px">
				<EcoSelect
					v-model="owner"
					label="Owner"
					required
					:options="owners"
					placeholder="Choose an owner"
					hint="The owner gets every reply on this request."
					first
				/>
				<p class="caption" style="margin-top: 12px">Value: <code class="doc-code-inline">{{ JSON.stringify(owner) }}</code></p>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Chosen, highlighted, disabled"
			description="Open it and use the arrow keys: the highlight skips Lyon, which stays listed with its reason."
			:code="open" :react="openReact"
			column
		>
			<div style="max-width: 320px; min-height: 330px"><EcoSelect v-model="site" label="Site" :options="sites" first /></div>
		</DemoBlock>

		<DemoBlock
			title="Searchable and clearable"
			description="For a long list: type to filter by name or team, ↑ ↓ to move, Enter to choose. The × clears the choice; so do Delete and Backspace on the trigger."
			:code="searchable" :react="searchableReact"
			column
		>
			<div style="max-width: 320px; min-height: 470px">
				<EcoSelect
					v-model="assignee"
					label="Assignee"
					:options="people"
					searchable
					search-placeholder="Search people or teams"
					clearable
					clear-label="Clear assignee"
					placeholder="Choose an assignee"
					first
				/>
				<p class="caption" style="margin-top: 12px">Value: <code class="doc-code-inline">{{ JSON.stringify(assignee) }}</code></p>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Server-side search"
			description="With filter set to false the list shows the options as given: answer @search by loading and replacing them. The trigger keeps the chosen label while the results leave it out."
			:code="server" :react="serverReact"
			column
		>
			<div style="max-width: 320px; min-height: 380px">
				<EcoSelect
					v-model="hub"
					label="Hub airport"
					:options="hubOptions"
					searchable
					:filter="false"
					:loading="hubLoading"
					search-placeholder="Search airports"
					empty-text="No airport by that name"
					clearable
					placeholder="Choose an airport"
					first
					@search="searchHubs"
				/>
				<p class="caption" style="margin-top: 12px">Value: <code class="doc-code-inline">{{ JSON.stringify(hub) }}</code></p>
			</div>
		</DemoBlock>

		<DemoBlock title="Small, in a toolbar" :code="small" :react="smallReact" column>
			<div style="min-height: 190px">
				<div style="display: flex; align-items: center; gap: 10px">
					<span id="doc-period-l" class="caption" style="color: var(--text-secondary)">Period</span>
					<EcoSelect v-model="period" size="sm" labelledby="doc-period-l" :options="periods" style="width: 168px" />
				</div>
			</div>
		</DemoBlock>

		<DemoBlock title="Disabled, with the reason" :code="disabled" :react="disabledReact" column>
			<div style="max-width: 320px">
				<EcoSelect
					model-value="team"
					label="Plan"
					disabled
					:options="[{ label: 'Team · 25 seats', value: 'team' }]"
					hint="Only an account owner can change the plan."
					first
				/>
			</div>
		</DemoBlock>

		<DemoBlock title="Invalid" description="Choose a term to clear the error." :code="invalid" :react="invalidReact" column>
			<div style="max-width: 320px; min-height: 160px">
				<EcoSelect
					v-model="term"
					label="Billing term"
					required
					:options="terms"
					placeholder="Choose a term"
					:error="term ? undefined : 'Choose a billing term to continue.'"
					first
				/>
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
