<script setup lang="ts">
import { EcoBadge } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const status = `<EcoBadge tone="success">Resolved</EcoBadge>
<EcoBadge tone="warning">Awaiting review</EcoBadge>
<EcoBadge tone="danger">Failed</EcoBadge>
<EcoBadge tone="accent">Scheduled</EcoBadge>
<EcoBadge tone="neutral">Archived</EcoBadge>`;
const statusReact = `<EcoBadge tone="success">Resolved</EcoBadge>
<EcoBadge tone="warning">Awaiting review</EcoBadge>
<EcoBadge tone="danger">Failed</EcoBadge>
<EcoBadge tone="accent">Scheduled</EcoBadge>
<EcoBadge tone="neutral">Archived</EcoBadge>`;

const counts = `<EcoBadge :count="3" />
<EcoBadge :count="12" />
<EcoBadge :count="128" />
<EcoBadge :count="9" tone="accent" />`;
const countsReact = `<EcoBadge count={3} />
<EcoBadge count={12} />
<EcoBadge count={128} />
<EcoBadge count={9} tone="accent" />`;

const rows = [
	{ name: "tone", type: '"success" | "warning" | "danger" | "accent" | "neutral"', default: '"neutral"', description: "Status colour. Every tone but neutral shows a dot. On a count, only accent and neutral apply." },
	{ name: "label", type: "string", description: "Text when you don't use the default slot. A status badge always carries one.", react: { description: "Text when you don't pass children. A status badge always carries one." } },
	{ name: "count", type: "number | string", description: "Render a notification count (badge--notification) instead of a status." },
	{ name: "max", type: "number", description: "Cap the count: 99 shows “99+”." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Badge"
		summary="Status badges with a dot — success, warning, danger, accent, neutral — plus a notification count, which is a quantity rather than a state."
		:components="['EcoBadge']"
	>
		<DemoBlock
			title="Status"
			description="Status colour travels only through badge and score, and never alone: every badge carries its own text label, so the state survives for anyone who cannot separate the hues."
			:code="status"
			:react="statusReact"
		>
			<EcoBadge tone="success">Resolved</EcoBadge>
			<EcoBadge tone="warning">Awaiting review</EcoBadge>
			<EcoBadge tone="danger">Failed</EcoBadge>
			<EcoBadge tone="accent">Scheduled</EcoBadge>
			<EcoBadge tone="neutral">Archived</EcoBadge>
		</DemoBlock>

		<DemoBlock
			title="Notification count"
			description="Filled rather than tinted, no dot, tabular figures. Under two digits it is a 19px circle; past that it grows into a pill. Danger by default; accent or neutral when the count is informational."
			:code="counts"
			:react="countsReact"
		>
			<div style="display: flex; align-items: center; gap: 14px">
				<EcoBadge :count="3" />
				<EcoBadge :count="12" />
				<EcoBadge :count="128" />
				<EcoBadge :count="9" tone="accent" />
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
