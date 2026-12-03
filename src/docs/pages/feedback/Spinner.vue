<script setup lang="ts">
import { ref } from "vue";
import { EcoButton, EcoCard, EcoKeyValue, EcoSpinner } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const refreshing = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
function refresh() {
	refreshing.value = true;
	clearTimeout(timer);
	timer = setTimeout(() => (refreshing.value = false), 2000);
}

const facts = [
	{ term: "Invoice", value: "INV-2041", num: true },
	{ term: "Billed to", value: "Northwind Academy" },
	{ term: "Amount", value: "₹ 1,24,500", num: true },
	{ term: "Due", value: "Aug 30" },
];

const sizesCode = `<EcoSpinner size="sm" />
<EcoSpinner />
<EcoSpinner size="lg" label="Loading the timetable" />`;
const sizesCodeReact = `<EcoSpinner size="sm" />
<EcoSpinner />
<EcoSpinner size="lg" label="Loading the timetable" />`;

const captionCode = `<EcoSpinner caption="Recalculating totals…" label="Recalculating totals" />`;
const captionCodeReact = `<EcoSpinner caption="Recalculating totals…" label="Recalculating totals" />`;

const wrapCode = `<EcoButton size="sm" icon="refresh-line" :loading="refreshing" @click="refresh">Refresh</EcoButton>

<EcoSpinner :spinning="refreshing" label="Refreshing the invoice">
  <EcoCard title="INV-2041">
    <EcoKeyValue :items="facts" />
  </EcoCard>
</EcoSpinner>`;
const wrapCodeReact = `const [refreshing, setRefreshing] = useState(false);

<EcoButton size="sm" icon="refresh-line" loading={refreshing} onClick={refresh}>Refresh</EcoButton>

<EcoSpinner spinning={refreshing} label="Refreshing the invoice">
  <EcoCard title="INV-2041">
    <EcoKeyValue items={facts} />
  </EcoCard>
</EcoSpinner>`;

const rows = [
	{ name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "16px inline with text, 24px, or 36px for a whole panel." },
	{ name: "label", type: "string", default: '"Loading"', description: "Accessible name in a visually hidden sr span inside role=\"status\". Say what is loading. \"\" renders it decoratively (inside a control already marked aria-busy)." },
	{ name: "caption", type: "string", description: "Visible line under the ring that says what is happening." },
	{ name: "spinning", type: "boolean", default: "true", description: "Show the ring. When wrapping content, also the mask, aria-busy and inert." },
	{ name: "#default", type: "slot", description: "Content to wrap. It stays rendered; while spinning it is dimmed under a mask, aria-busy and inert, with the ring centred.", react: { type: "ReactNode" } },
];
</script>

<template>
	<DocPage
		group="Feedback & overlays"
		title="Spinner"
		summary="A ring for work in flight — a save, a refresh — alone, with a caption, or over the content it is recomputing."
		:components="['EcoSpinner']"
	>
		<DemoBlock
			title="Sizes"
			description="One role=&quot;status&quot; named by label (visually hidden). It is honest for a second or two; a page or section loading its data for the first time takes a Skeleton instead."
			:code="sizesCode"
			:react="sizesCodeReact"
		>
			<EcoSpinner size="sm" />
			<EcoSpinner />
			<EcoSpinner size="lg" label="Loading the timetable" />
		</DemoBlock>

		<DemoBlock title="With a caption" description="Say what is happening, not just that something is." :code="captionCode" :react="captionCodeReact">
			<EcoSpinner caption="Recalculating totals…" label="Recalculating totals" />
		</DemoBlock>

		<DemoBlock
			title="Over content"
			description="Wrap a region that is being refreshed. It stays in place, dimmed and inert, so nothing jumps; keep the control that started the work outside the wrapper. Replaces a-spin :spinning."
			:code="wrapCode"
			:react="wrapCodeReact"
			column
		>
			<div>
				<EcoButton size="sm" icon="refresh-line" :loading="refreshing" @click="refresh">Refresh</EcoButton>
			</div>
			<EcoSpinner :spinning="refreshing" label="Refreshing the invoice">
				<EcoCard title="INV-2041">
					<EcoKeyValue :items="facts" />
				</EcoCard>
			</EcoSpinner>
		</DemoBlock>

		<DemoBlock
			title="Reduced motion"
			description="With prefers-reduced-motion the ring stops turning and pulses slowly instead. It never freezes: a still ring reads as a hang."
		>
			<EcoSpinner caption="Saving" label="Saving" />
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
