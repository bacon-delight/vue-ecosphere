<script setup lang="ts">
import { EcoMeter } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const bars = `<EcoMeter :value="82" aria-label="Seats filled" />
<EcoMeter :value="94" state="ok" aria-label="Fees cleared" />
<EcoMeter :value="61" state="warn" aria-label="Papers set" />
<EcoMeter :value="28" state="bad" aria-label="Rooms mapped" />`;
const barsReact = `<EcoMeter value={82} aria-label="Seats filled" />
<EcoMeter value={94} state="ok" aria-label="Fees cleared" />
<EcoMeter value={61} state="warn" aria-label="Papers set" />
<EcoMeter value={28} state="bad" aria-label="Rooms mapped" />`;

const rings = `<EcoMeter form="ring" :value="91" label="Attendance" />
<EcoMeter form="ring" :value="96" state="ok" label="Fees cleared" />
<EcoMeter form="ring" :value="64" state="warn" label="Papers set" />
<EcoMeter form="ring" :value="31" state="bad" label="Rooms mapped" />`;
const ringsReact = `<EcoMeter form="ring" value={91} label="Attendance" />
<EcoMeter form="ring" value={96} state="ok" label="Fees cleared" />
<EcoMeter form="ring" value={64} state="warn" label="Papers set" />
<EcoMeter form="ring" value={31} state="bad" label="Rooms mapped" />`;

const row = `<div class="lbr">
  <span class="lbr__b">
    <span id="g9d" class="lbr__n">Grade 9 · section D</span>
    <span class="lbr__h">38 of 42 seats</span>
  </span>
  <EcoMeter :value="90" aria-labelledby="g9d" />
</div>`;
const rowReact = `<div className="lbr">
  <span className="lbr__b">
    <span id="g9d" className="lbr__n">Grade 9 · section D</span>
    <span className="lbr__h">38 of 42 seats</span>
  </span>
  <EcoMeter value={90} aria-labelledby="g9d" />
</div>`;

const rows = [
	{ name: "value", type: "number", description: "Required. The proportion, 0–100 (clamped)." },
	{ name: "form", type: '"bar" | "ring"', default: '"bar"', description: "Bar for one column of many; ring for a single figure leading a card." },
	{ name: "state", type: '"ok" | "warn" | "bad"', description: "Colours the fill by state. Only where high and low genuinely mean good and bad." },
	{ name: "label", type: "string", description: "Ring caption (eyebrow) below the figure." },
	{ name: "showValue", type: "boolean", default: "true", description: "The figure beside a bar. A bar alone shows the shape of a number nobody can read." },
	{
		name: "aria-label / aria-labelledby",
		type: "string",
		description:
			"Names the meter (role=\"meter\", 0–100) for assistive tech. A ring is named by its label; give every bar one, or point it at the row's name.",
	},
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Meter"
		summary="One proportion, in the two shapes a dashboard needs: a 6px bar and a 92px ring."
		:components="['EcoMeter']"
	>
		<DemoBlock
			title="Bar — in a row, beside its figure"
			description="Attendance at 61% is a warning; 61% of the syllabus covered in October is not. Use state only where it means something."
			:code="bars"
			:react="barsReact"
			column
		>
			<div style="display: flex; flex-direction: column; gap: 14px; max-width: 320px">
				<EcoMeter :value="82" aria-label="Seats filled" />
				<EcoMeter :value="94" state="ok" aria-label="Fees cleared" />
				<EcoMeter :value="61" state="warn" aria-label="Papers set" />
				<EcoMeter :value="28" state="bad" aria-label="Rooms mapped" />
			</div>
		</DemoBlock>

		<DemoBlock title="Ring — leading a card" description="The ring is self-labelling: the figure sits in the middle." :code="rings" :react="ringsReact">
			<div class="crow" style="gap: 24px">
				<EcoMeter form="ring" :value="91" label="Attendance" />
				<EcoMeter form="ring" :value="96" state="ok" label="Fees cleared" />
				<EcoMeter form="ring" :value="64" state="warn" label="Papers set" />
				<EcoMeter form="ring" :value="31" state="bad" label="Rooms mapped" />
			</div>
		</DemoBlock>

		<DemoBlock title="Bar inside a list row" description="Down a list, the bar keeps a fixed share of the row so every bar lines up." :code="row" :react="rowReact" column>
			<div style="max-width: 520px">
				<div class="lbr">
					<span class="lbr__b"><span id="doc-meter-g9d" class="lbr__n">Grade 9 · section D</span><span class="lbr__h">38 of 42 seats</span></span>
					<EcoMeter :value="90" aria-labelledby="doc-meter-g9d" />
				</div>
				<div class="lbr">
					<span class="lbr__b"><span id="doc-meter-g10a" class="lbr__n">Grade 10 · section A</span><span class="lbr__h">41 of 44 seats</span></span>
					<EcoMeter :value="93" state="ok" aria-labelledby="doc-meter-g10a" />
				</div>
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
