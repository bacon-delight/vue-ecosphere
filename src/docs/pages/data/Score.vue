<script setup lang="ts">
import { EcoScore } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const scale = [
	{ level: 1, value: 95 },
	{ level: 2, value: 92 },
	{ level: 3, value: 89 },
	{ level: 4, value: 72 },
	{ level: 5, value: 61 },
	{ level: 6, value: 48 },
] as const;

const code = `<EcoScore :level="1" :value="95" />
<EcoScore :level="2" :value="92" />
<EcoScore :level="3" :value="89" />
<EcoScore :level="4" :value="72" />
<EcoScore :level="5" :value="61" />
<EcoScore :level="6" :value="48" />`;
const codeReact = `<EcoScore level={1} value={95} />
<EcoScore level={2} value={92} />
<EcoScore level={3} value={89} />
<EcoScore level={4} value={72} />
<EcoScore level={5} value={61} />
<EcoScore level={6} value={48} />`;

const rows = [
	{ name: "level", type: "1 | 2 | 3 | 4 | 5 | 6", description: "Required. Step on the scale: sc1 is the best match, sc6 the weakest." },
	{ name: "value", type: "number | string", description: "The figure. A number renders as a percentage; the default slot overrides it.", react: { description: "The figure. A number renders as a percentage; children override it." } },
];
</script>

<template>
	<DocPage group="Data display" title="Score" summary="Match score pill on the six-step scale, sc1 (best) to sc6." :components="['EcoScore']">
		<DemoBlock
			title="Scale"
			description="The step is yours to choose from the figure; the colour never travels without it."
			:code="code"
			:react="codeReact"
		>
			<div style="display: flex; flex-wrap: wrap; gap: 8px">
				<EcoScore v-for="s in scale" :key="s.level" :level="s.level" :value="s.value" />
			</div>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
