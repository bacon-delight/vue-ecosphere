<script setup lang="ts">
import { reactive, ref } from "vue";
import { EcoRowGroup, EcoRowItem } from "vue-ecosphere";
import type { EcoRowItemData } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const items = reactive<EcoRowItemData[]>([
	{ id: "pg", initials: "PG", name: "payments-gateway", score: "95%", hint: "Service · owned by Platform", status: { label: "Healthy", tone: "success" }, saved: false },
	{ id: "iq", initials: "IQ", name: "ingest-queue", score: "88%", hint: "Service · owned by Data", status: { label: "Degraded", tone: "warning" }, saved: false },
]);
const opened = ref("");

const code = `<EcoRowGroup
  title="Closest matches"
  :tone="1"
  :items="items"
  @open="(item) => go(item)"
  @save="(item) => (item.saved = !item.saved)"
  @action="(item) => go(item)"
/>`;
const codeReact = `const [items, setItems] = useState(initialItems);

<EcoRowGroup
  title="Closest matches"
  tone={1}
  items={items}
  onOpen={(item) => go(item)}
  onSave={(item) => setItems((list) => list.map((i) => (i.id === item.id ? { ...i, saved: !i.saved } : i)))}
  onAction={(item) => go(item)}
/>`;

const slotCode = `<EcoRowGroup title="Closest matches">
  <EcoRowItem name="payments-gateway" initials="PG" score="95%" hint="Service · owned by Platform"
    :status="{ label: 'Healthy', tone: 'success' }" @open="go" />
</EcoRowGroup>`;
const slotCodeReact = `<EcoRowGroup title="Closest matches">
  <EcoRowItem name="payments-gateway" initials="PG" score="95%" hint="Service · owned by Platform"
    status={{ label: "Healthy", tone: "success" }} onOpen={go} />
</EcoRowGroup>`;

const props = [
	{ name: "title", type: "string", description: "Band title." },
	{ name: "tone", type: "1 | 2 | 3 | 4 | 5 | 6", default: "1", description: "Band dot (dot1…dot6); also the default score step of its rows." },
	{ name: "level", type: "2 | 3 | 4", default: "2", description: "Heading level of the band title." },
	{ name: "items", type: "EcoRowItemData[]", description: "Rows as data: id, initials, name, hint, score, scoreTone, status, saved. Or put EcoRowItems in the default slot.", react: { description: "Rows as data: id, initials, name, hint, score, scoreTone, status, saved. Or put EcoRowItems in children." } },
	{ name: "@open / @save / @action", type: "(item) => void", description: "Row opened (a click anywhere on it, or Enter / Space on its name, a button that covers the row), bookmark toggled, primary clicked." },
	{ name: "#actions", type: "{ item }", description: "Replace a row’s badge and buttons." },
	{ name: "EcoRowItem", type: "component", description: "name, hint, initials, score, scoreTone, status, saveButton, saved, actionLabel (default “Open”), selected.", react: { description: "name, hint, initials, score, scoreTone, status, saveButton, saved, actionLabel (default “Open”), selected; avatar and actions (ReactNode); onOpen, onSave, onAction." } },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Row group"
		summary="A titled band with its rows underneath: the unit you repeat when a list is ranked or bucketed rather than flat."
		:components="['EcoRowGroup', 'EcoRowItem']"
	>
		<DemoBlock
			title="Group and rows"
			description="The band dot takes the same ramp as the score pill, so the group’s colour and its rows’ scores agree. Two or three groups per view."
			:code="code" :react="codeReact"
			column
		>
			<EcoRowGroup
				title="Closest matches"
				:tone="1"
				:items="items"
				@open="(item) => (opened = item.name)"
				@action="(item) => (opened = item.name)"
				@save="(item) => (item.saved = !item.saved)"
			/>
			<p class="caption" aria-live="polite">{{ opened ? `Opened ${opened}` : "Open a row, or save it." }}</p>
		</DemoBlock>

		<DemoBlock title="Rows in the slot" description="Compose rows yourself with EcoRowItem." :code="slotCode" :react="slotCodeReact" column>
			<EcoRowGroup title="Closest matches">
				<EcoRowItem name="payments-gateway" initials="PG" score="95%" hint="Service · owned by Platform" :status="{ label: 'Healthy', tone: 'success' }" @open="opened = 'payments-gateway'" />
			</EcoRowGroup>
		</DemoBlock>

		<PropsTable :rows="props" />
	</DocPage>
</template>
