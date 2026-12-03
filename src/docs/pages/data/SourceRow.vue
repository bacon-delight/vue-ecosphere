<script setup lang="ts">
import { EcoSourceRow } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const code = `<EcoSourceRow title="NCERT Mathematics 9" extent="412 pages · chapters 1–12" :status="{ label: 'Indexed', tone: 'success' }" />
<EcoSourceRow title="RD Sharma Mathematics 9" extent="688 pages · chapters 1–25" :status="{ label: 'Indexed', tone: 'success' }" />
<EcoSourceRow title="School question bank 2024–26" extent="1,140 questions" :status="{ label: 'Indexing', tone: 'accent' }" />
<EcoSourceRow title="Board paper archive" :status="{ label: 'Not uploaded', tone: 'warning' }" />`;
const codeReact = `<EcoSourceRow title="NCERT Mathematics 9" extent="412 pages · chapters 1–12" status={{ label: "Indexed", tone: "success" }} />
<EcoSourceRow title="RD Sharma Mathematics 9" extent="688 pages · chapters 1–25" status={{ label: "Indexed", tone: "success" }} />
<EcoSourceRow title="School question bank 2024–26" extent="1,140 questions" status={{ label: "Indexing", tone: "accent" }} />
<EcoSourceRow title="Board paper archive" status={{ label: "Not uploaded", tone: "warning" }} />`;

const props = [
	{ name: "title", type: "string", description: "The source’s name." },
	{ name: "extent", type: "string", default: '"—"', description: "Pages, chapters, question count — compared down the column." },
	{ name: "status", type: "EcoDataBadge", description: "Indexed, indexing or not uploaded. A source that is not indexed cannot contribute. Or the #badge slot.", react: { description: "Indexed, indexing or not uploaded. A source that is not indexed cannot contribute. Or the badge prop (ReactNode)." } },
	{ name: "coverColor / coverImage", type: "string", description: "Bind a colour or an image to the 30×38 spine. Without either it is a ph placeholder." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Source row"
		summary="A document the system has ingested: a spine, the title, its extent, and whether it is indexed yet."
		:components="['EcoSourceRow']"
	>
		<DemoBlock
			title="The shelf a question bank draws on"
			description="A stack of spines reads as a shelf: how much a generated paper is actually drawing on. For a general file row, use ListRow."
			:code="code" :react="codeReact"
			column
		>
			<div style="max-width: 520px">
				<EcoSourceRow title="NCERT Mathematics 9" extent="412 pages · chapters 1–12" :status="{ label: 'Indexed', tone: 'success' }" />
				<EcoSourceRow title="RD Sharma Mathematics 9" extent="688 pages · chapters 1–25" :status="{ label: 'Indexed', tone: 'success' }" />
				<EcoSourceRow title="School question bank 2024–26" extent="1,140 questions" :status="{ label: 'Indexing', tone: 'accent' }" />
				<EcoSourceRow title="Board paper archive" :status="{ label: 'Not uploaded', tone: 'warning' }" />
			</div>
		</DemoBlock>
		<PropsTable :rows="props" />
	</DocPage>
</template>
