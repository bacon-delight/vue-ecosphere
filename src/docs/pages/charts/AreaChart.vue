<script setup lang="ts">
import { EcoAreaChart } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const months = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];
const titles = ["March", "April", "May", "June", "July", "August", "September", "October"].map((m) => `${m} 2026`);
const received = [210, 248, 232, 301, 288, 344, 362, 410];
const blocked = [22, 19, 17, 18, 15, 13, 12, 11];
const waiting = [30, 28, 33, 31, 36, 34, 38, 41];

const basic = `<EcoAreaChart
  :labels="['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']"
  :data="[210, 248, 232, 301, 288, 344, 362, 410]"
  :titles="titles"
  unit="requests"
  aria-label="Requests received by month"
  caption="Hover a month for its figure. Cumulative per month, March – October."
>
  <template #head>
    <div class="card__head">
      <div>
        <p class="eyebrow">Requests received</p>
        <div class="stat__value"><span class="stat__n">410</span><span class="stat__delta"><i class="ri-arrow-up-line" aria-hidden="true"></i>13%</span></div>
      </div>
    </div>
  </template>
</EcoAreaChart>`;

const card = `<div class="card">
  <div class="card__body">
    <EcoAreaChart :labels="months" :data="received" unit="requests" :height="172">
      <template #head>
        <div class="card__head">
          <div>
            <p class="eyebrow">Requests received</p>
            <div class="stat__value"><span class="stat__n">410</span><span class="stat__delta"><i class="ri-arrow-up-line" aria-hidden="true"></i>13%</span></div>
          </div>
        </div>
      </template>
    </EcoAreaChart>
  </div>
</div>`;

const small = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
  <EcoAreaChart small title="Blocked" :series-slot="5" :labels="months" :data="[22, 19, 17, 18, 15, 13, 12, 11]" unit="blocked" />
  <EcoAreaChart small title="Awaiting review" :series-slot="2" :labels="months" :data="[30, 28, 33, 31, 36, 34, 38, 41]" unit="waiting" />
</div>`;

const basicReact = `<EcoAreaChart
  labels={["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"]}
  data={[210, 248, 232, 301, 288, 344, 362, 410]}
  titles={titles}
  unit="requests"
  ariaLabel="Requests received by month"
  caption="Hover a month for its figure. Cumulative per month, March – October."
  head={
    <div className="card__head">
      <div>
        <p className="eyebrow">Requests received</p>
        <div className="stat__value"><span className="stat__n">410</span><span className="stat__delta"><i className="ri-arrow-up-line" aria-hidden="true"></i>13%</span></div>
      </div>
    </div>
  }
/>`;

const cardReact = `<div className="card">
  <div className="card__body">
    <EcoAreaChart
      labels={months}
      data={received}
      unit="requests"
      height={172}
      head={
        <div className="card__head">
          <div>
            <p className="eyebrow">Requests received</p>
            <div className="stat__value"><span className="stat__n">410</span><span className="stat__delta"><i className="ri-arrow-up-line" aria-hidden="true"></i>13%</span></div>
          </div>
        </div>
      }
    />
  </div>
</div>`;

const smallReact = `<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
  <EcoAreaChart small title="Blocked" seriesSlot={5} labels={months} data={[22, 19, 17, 18, 15, 13, 12, 11]} unit="blocked" />
  <EcoAreaChart small title="Awaiting review" seriesSlot={2} labels={months} data={[30, 28, 33, 31, 36, 34, 38, 41]} unit="waiting" />
</div>`;

const rows = [
	{ name: "labels", type: "string[]", description: "Period labels under the plot; the current one in accent." },
	{ name: "data", type: "number[]", description: "One series of volumes (never a rate or an average)." },
	{ name: "seriesSlot", type: '1 | 2 | 3 | 4 | 5 | 6 | "rest"', default: "1", description: "Series slot on plot--slot." },
	{ name: "current", type: "number | string", default: "latest", description: "Label shown as xl on." },
	{ name: "unit", type: "string", description: "Words after each figure in the tipbox: “requests”." },
	{ name: "titles", type: "string[]", description: "Long period names for each point's hit label." },
	{ name: "valueFormat", type: "(v: number) => string", description: "Formats the tipbox figure." },
	{ name: "small", type: "boolean", default: "false", description: "Small multiple: no labels, a bare chart__t title." },
	{ name: "max", type: "number", description: "Shared scale ceiling, so small multiples compare." },
	{ name: "height / width", type: "number", default: "250 (150 small) / measured", description: "viewBox size." },
	{
		name: "title / subtitle / caption / ariaLabel",
		type: "string",
		description: "Head, closing chart__sub and the svg label. Slot head replaces the head.",
		react: { description: "Head, closing chart__sub and the svg label. The head prop (ReactNode) replaces the head; actions and footer add to it." },
	},
	{ name: "emptyTitle / emptyText", type: "string", description: "chart__empty when there is no data." },
];
</script>

<template>
	<DocPage
		group="Charts"
		title="Area chart"
		summary="One series over time: a smoothed curve, a gradient fading from 22% to nothing, a dot on every point and a tooltip per point."
		:components="['EcoAreaChart']"
	>
		<DemoBlock title="Area chart" description="Lead with the number: the figure and its delta sit above the plot, which carries no y-axis." :code="basic" :react="basicReact" column>
			<EcoAreaChart
				:labels="months"
				:data="received"
				:titles="titles"
				unit="requests"
				aria-label="Requests received by month"
				caption="Hover a month for its figure. Cumulative per month, March – October."
			>
				<template #head>
					<div class="card__head">
						<div>
							<p class="eyebrow">Requests received</p>
							<div class="stat__value">
								<span class="stat__n">410</span><span class="stat__delta"><i class="ri-arrow-up-line" aria-hidden="true"></i>13%</span>
							</div>
						</div>
					</div>
				</template>
			</EcoAreaChart>
		</DemoBlock>

		<DemoBlock title="In a card" description="The same chart, laid out at the card's width." :code="card" :react="cardReact">
			<div class="card" style="width: 600px; max-width: 100%">
				<div class="card__body">
					<EcoAreaChart :labels="months" :data="received" :titles="titles" unit="requests" :height="172" aria-label="Requests received by month">
						<template #head>
							<div class="card__head">
								<div>
									<p class="eyebrow">Requests received</p>
									<div class="stat__value">
										<span class="stat__n">410</span><span class="stat__delta"><i class="ri-arrow-up-line" aria-hidden="true"></i>13%</span>
									</div>
								</div>
							</div>
						</template>
					</EcoAreaChart>
				</div>
			</div>
		</DemoBlock>

		<DemoBlock title="Small multiples" description="To compare, split into small multiples rather than stacking two gradients; drop the labels and the head at this size." :code="small" :react="smallReact" column>
			<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px">
				<EcoAreaChart small title="Blocked" :series-slot="5" :labels="months" :titles="titles" :data="blocked" unit="blocked" aria-label="Blocked requests by month" />
				<EcoAreaChart small title="Awaiting review" :series-slot="2" :labels="months" :titles="titles" :data="waiting" unit="waiting" aria-label="Requests awaiting review by month" />
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
