<script setup lang="ts">
import { computed, ref } from "vue";
import { EcoKpi, EcoStat, EcoValueChange } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

// A small, interactive period control in the artifact's wknav markup.
const periods = [
	{ label: "This week", value: 18, delta: "32%", trend: "up" as const },
	{ label: "Last week", value: 14, delta: "8%", trend: "down" as const },
	{ label: "2 weeks ago", value: 15, delta: "4%", trend: "up" as const },
];
const at = ref(0);
const p = computed(() => periods[at.value]);

const segments = [
	{ label: "Responded", value: 45 },
	{ label: "Awaiting review", value: 31 },
	{ label: "No response", value: 24 },
];

const statCode = `<EcoStat label="Requests closed" :value="18" delta="32%" trend="up">
  <template #actions>
    <div class="wknav">
      <button class="iconbtn iconbtn--sm" type="button" aria-label="Previous period" @click="prev">
        <i class="ri-arrow-left-s-line" aria-hidden="true"></i></button>
      <span class="rangebtn" aria-live="polite">This week</span>
      <button class="iconbtn iconbtn--sm" type="button" aria-label="Next period" :disabled="isLatest" @click="next">
        <i class="ri-arrow-right-s-line" aria-hidden="true"></i></button>
    </div>
  </template>
</EcoStat>`;
const statCodeReact = `<EcoStat
  label="Requests closed"
  value={18}
  delta="32%"
  trend="up"
  actions={
    <div className="wknav">
      <button className="iconbtn iconbtn--sm" type="button" aria-label="Previous period" onClick={prev}>
        <i className="ri-arrow-left-s-line" aria-hidden="true"></i></button>
      <span className="rangebtn" aria-live="polite">This week</span>
      <button className="iconbtn iconbtn--sm" type="button" aria-label="Next period" disabled={isLatest} onClick={next}>
        <i className="ri-arrow-right-s-line" aria-hidden="true"></i></button>
    </div>
  }
/>`;
const segCode = `<EcoStat :segments="[
  { label: 'Responded', value: 45 },
  { label: 'Awaiting review', value: 31 },
  { label: 'No response', value: 24 },
]" />`;
const segCodeReact = `<EcoStat
  segments={[
    { label: "Responded", value: 45 },
    { label: "Awaiting review", value: 31 },
    { label: "No response", value: 24 },
  ]}
/>`;
const kpiCode = `<div class="kpis">
  <EcoKpi label="Revenue in May" icon="money-dollar-circle-line" value="$4.82M"
    delta="Up 6.1%" vs="vs April" judgement="good" hint="All product lines, before tax" />
  <EcoKpi label="Average order value" icon="shopping-bag-line" value="$86.40"
    delta="Down 4.5%" trend="down" vs="vs April" judgement="bad" hint="Across 55,790 orders · online and in store" />
  <EcoKpi label="Returns, last 12 months" icon="refresh-line" value="$1.21M"
    delta="Down 8.2%" trend="down" vs="vs the prior 12 months" judgement="good" hint="Refunds and exchanges" />
  <EcoKpi label="Units in stock" icon="box-3-line" value="18,420" delta="Up 2.0%" vs="vs April" hint="Six warehouses" />
</div>`;
const kpiCodeReact = `<div className="kpis">
  <EcoKpi label="Revenue in May" icon="money-dollar-circle-line" value="$4.82M"
    delta="Up 6.1%" vs="vs April" judgement="good" hint="All product lines, before tax" />
  <EcoKpi label="Average order value" icon="shopping-bag-line" value="$86.40"
    delta="Down 4.5%" trend="down" vs="vs April" judgement="bad" hint="Across 55,790 orders · online and in store" />
  <EcoKpi label="Returns, last 12 months" icon="refresh-line" value="$1.21M"
    delta="Down 8.2%" trend="down" vs="vs the prior 12 months" judgement="good" hint="Refunds and exchanges" />
  <EcoKpi label="Units in stock" icon="box-3-line" value="18,420" delta="Up 2.0%" vs="vs April" hint="Six warehouses" />
</div>`;
const kpiStatesCode = `<EcoKpi label="Revenue in June" icon="money-dollar-circle-line" loading />
<EcoKpi label="Active stores" icon="store-2-line" value="42" delta="Unchanged" trend="flat" vs="vs April" hint="Open at least one day in May" />
<EcoKpi label="Revenue, last 12 months" icon="line-chart-line" value="$52.6M" hint="No earlier 12 months stored to compare with" />`;
const kpiStatesCodeReact = `<EcoKpi label="Revenue in June" icon="money-dollar-circle-line" loading />
<EcoKpi label="Active stores" icon="store-2-line" value="42" delta="Unchanged" trend="flat" vs="vs April" hint="Open at least one day in May" />
<EcoKpi label="Revenue, last 12 months" icon="line-chart-line" value="$52.6M" hint="No earlier 12 months stored to compare with" />`;
const vcCode = `<EcoValueChange from="12.40" to="13.10" change="+5.6%" label="From 12.40 to 13.10, up 5.6%" />
<EcoValueChange from="9.80" to="9.49" change="−3.2%" label="From 9.80 to 9.49, down 3.2%" />
<EcoValueChange to="4.50" change="No change" label="4.50, unchanged" />
<EcoValueChange from="3.4 days" to="2.9 days" change="−14.7%" tone="success"
  label="Average delivery time from 3.4 to 2.9 days, down 14.7%, an improvement" />`;
const vcCodeReact = `<EcoValueChange from="12.40" to="13.10" change="+5.6%" label="From 12.40 to 13.10, up 5.6%" />
<EcoValueChange from="9.80" to="9.49" change="−3.2%" label="From 9.80 to 9.49, down 3.2%" />
<EcoValueChange to="4.50" change="No change" label="4.50, unchanged" />
<EcoValueChange from="3.4 days" to="2.9 days" change="−14.7%" tone="success"
  label="Average delivery time from 3.4 to 2.9 days, down 14.7%, an improvement" />`;

const statProps = [
	{ name: "label", type: "string", description: "Eyebrow over the figure." },
	{ name: "value", type: "string | number", description: "The figure, in --font-num with tabular digits." },
	{ name: "delta / trend", type: 'string / "up" | "down"', default: '— / "up"', description: "Delta with an arrow; down takes stat__delta--down. Say what it is measured against, or leave it off." },
	{ name: "segments", type: "EcoStatSegment[]", description: "{ label, value, color?, display? }: the segbar and its legend. Colours default to the --p5, --p2, --p0 ramp." },
	{ name: "#actions", type: "—", description: "The period control beside the figure (wknav)." },
];
const kpiProps = [
	{ name: "label / icon", type: "string", description: "Tile name and its decorative RemixIcon." },
	{ name: "value", type: "string | number", description: "Formatted before it reaches the tile; it does not abbreviate." },
	{ name: "delta / trend / vs", type: 'string / "up" | "down" | "flat" / string', description: "Arrow and words (“Up 6.1%”) and what it is measured against." },
	{ name: "judgement", type: '"good" | "bad"', description: "Tone only where direction is a judgement; it follows the judgement, not the arrow." },
	{ name: "hint", type: "string", description: "Helper at the foot of the tile; aligns across a kpis row." },
	{ name: "loading", type: "boolean", default: "false", description: "Skeletons with aria-busy; label and icon stay." },
	{ name: "level", type: "2 | 3 | 4", description: "Make the label a heading." },
	{ name: "EcoValueChange", type: "component", description: "from, to, change, tone (default neutral), label (the sr sentence)." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Statistics"
		summary="The figures a dashboard leads with: an eyebrow, a value with its delta, a segmented bar and its legend — and KPI tiles."
		:components="['EcoStat', 'EcoKpi', 'EcoValueChange']"
	>
		<DemoBlock title="Stat" description="Lead with the number, not a chart. Step through the periods: the delta follows the direction." :code="statCode" :react="statCodeReact" column>
			<div style="width: 554px; max-width: 100%">
				<EcoStat label="Requests closed" :value="p.value" :delta="p.delta" :trend="p.trend">
					<template #actions>
						<div class="wknav">
							<button class="iconbtn iconbtn--sm" type="button" aria-label="Previous period" :disabled="at === periods.length - 1" @click="at++">
								<i class="ri-arrow-left-s-line" aria-hidden="true"></i>
							</button>
							<span class="rangebtn" aria-live="polite">{{ p.label }}</span>
							<button class="iconbtn iconbtn--sm" type="button" aria-label="Next period" :disabled="at === 0" @click="at--">
								<i class="ri-arrow-right-s-line" aria-hidden="true"></i>
							</button>
						</div>
					</template>
				</EcoStat>
			</div>
		</DemoBlock>

		<DemoBlock title="Segbar and legend" description="The parts of one figure, coloured by the magnitude ramp." :code="segCode" :react="segCodeReact" column>
			<div style="width: 514px; max-width: 100%"><EcoStat :segments="segments" /></div>
		</DemoBlock>

		<DemoBlock title="KPI grid" description="Icon, value, toned delta, helper. Returns going down is good: the tone follows the judgement." :code="kpiCode" :react="kpiCodeReact" column>
			<div class="kpis" style="grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr))">
				<EcoKpi label="Revenue in May" icon="money-dollar-circle-line" value="$4.82M" delta="Up 6.1%" vs="vs April" judgement="good" hint="All product lines, before tax" />
				<EcoKpi label="Average order value" icon="shopping-bag-line" value="$86.40" delta="Down 4.5%" trend="down" vs="vs April" judgement="bad" hint="Across 55,790 orders · online and in store" />
				<EcoKpi label="Returns, last 12 months" icon="refresh-line" value="$1.21M" delta="Down 8.2%" trend="down" vs="vs the prior 12 months" judgement="good" hint="Refunds and exchanges" />
				<EcoKpi label="Units in stock" icon="box-3-line" value="18,420" delta="Up 2.0%" vs="vs April" hint="Six warehouses" />
			</div>
		</DemoBlock>

		<DemoBlock title="KPI states" description="Loading, unchanged, and nothing to compare — never “0%” for a comparison that does not exist." :code="kpiStatesCode" :react="kpiStatesCodeReact" column>
			<div class="kpis" style="grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr))">
				<EcoKpi label="Revenue in June" icon="money-dollar-circle-line" loading />
				<EcoKpi label="Active stores" icon="store-2-line" value="42" delta="Unchanged" trend="flat" vs="vs April" hint="Open at least one day in May" />
				<EcoKpi label="Revenue, last 12 months" icon="line-chart-line" value="$52.6M" hint="No earlier 12 months stored to compare with" />
			</div>
		</DemoBlock>

		<DemoBlock title="Value change" description="Old value struck through, the new one, a signed badge; a screen reader hears one sentence." :code="vcCode" :react="vcCodeReact" column>
			<div class="card" style="max-width: 520px">
				<div class="card__body">
					<ul class="vchanges">
						<li>
							<h3 class="vchanges__t">Standard unit price</h3>
							<EcoValueChange from="12.40" to="13.10" change="+5.6%" label="From 12.40 to 13.10, up 5.6%" />
							<p class="caption">Per unit · effective 1 Jan 2027</p>
						</li>
						<li>
							<h3 class="vchanges__t">Bulk unit price, 100 units or more</h3>
							<EcoValueChange from="9.80" to="9.49" change="−3.2%" label="From 9.80 to 9.49, down 3.2%" />
							<p class="caption">Per unit · effective 1 Jan 2027</p>
						</li>
						<li>
							<h3 class="vchanges__t">Delivery charge</h3>
							<EcoValueChange to="4.50" change="No change" label="4.50, unchanged" />
							<p class="caption">Per order · no new rate</p>
						</li>
					</ul>
				</div>
			</div>
			<EcoValueChange from="3.4 days" to="2.9 days" change="−14.7%" tone="success" label="Average delivery time from 3.4 to 2.9 days, down 14.7%, an improvement" />
		</DemoBlock>

		<PropsTable title="Stat API" :rows="statProps" />
		<PropsTable title="Kpi and ValueChange API" :rows="kpiProps" />
	</DocPage>
</template>
