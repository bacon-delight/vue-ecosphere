<script setup lang="ts">
import { ref } from "vue";
import { EcoPlanCard } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const chosen = ref("");

const code = `<div class="cg cg--3">
  <EcoPlanCard
    eyebrow="Foundation"
    title="Practice that marks itself"
    price="₹499"
    period="/ month"
    :features="[
      'Daily practice set on the three weak strands',
      'Step-marked instantly, with the worked solution',
      'Weekly progress note to the guardian',
    ]"
  />
  <EcoPlanCard
    picked
    eyebrow="Guided"
    title="A teacher in the loop"
    price="₹1,299"
    period="/ month"
    action-label="Choose Guided"
    :features="[
      'Everything in Foundation',
      'Fortnightly review by the subject teacher',
      'Two live doubt sessions a month',
      'Report card annotated with what to do next',
    ]"
    @choose="choose('guided')"
  />
  <EcoPlanCard eyebrow="Board year" title="The last mile" price="₹2,499" period="/ month" :features="[…]" />
</div>`;
const codeReact = `<div className="cg cg--3">
  <EcoPlanCard
    eyebrow="Foundation"
    title="Practice that marks itself"
    price="₹499"
    period="/ month"
    features={[
      "Daily practice set on the three weak strands",
      "Step-marked instantly, with the worked solution",
      "Weekly progress note to the guardian",
    ]}
  />
  <EcoPlanCard
    picked
    eyebrow="Guided"
    title="A teacher in the loop"
    price="₹1,299"
    period="/ month"
    actionLabel="Choose Guided"
    features={[
      "Everything in Foundation",
      "Fortnightly review by the subject teacher",
      "Two live doubt sessions a month",
      "Report card annotated with what to do next",
    ]}
    onChoose={() => choose("guided")}
  />
  <EcoPlanCard eyebrow="Board year" title="The last mile" price="₹2,499" period="/ month" features={[…]} />
</div>`;

const rows = [
	{ name: "eyebrow", type: "string", description: "What the plan is filed under (“Foundation”)." },
	{ name: "title", type: "string", description: "Required. The promise — what is being bought." },
	{ name: "price", type: "string", description: "Required. The figure, the largest on the page." },
	{ name: "period", type: "string", description: "Beside the price, in muted ink (“/ month”)." },
	{ name: "features", type: "string[]", description: "What is included. Lead every list after the first with “Everything in <previous>”.", react: { type: "string[] | ReactNode", description: "What is included: strings, or your own li elements as a node. Lead every list after the first with “Everything in <previous>”." } },
	{ name: "actionLabel", type: "string", default: '"Choose this plan"', description: "Button label. The action slot replaces the button.", react: { description: "Button label. The action prop (a ReactNode) replaces the button." } },
	{ name: "picked", type: "boolean", default: "false", description: "The recommended plan: selection ring and the one primary button." },
	{ name: "@choose", type: "(e: MouseEvent)", description: "The plan's button was pressed." },
];
</script>

<template>
	<DocPage
		group="Layout"
		title="Plan card"
		summary="The price card: eyebrow, promise, price, what is included, and one action."
		:components="['EcoPlanCard']"
	>
		<DemoBlock
			title="Three plans, with the recommended one picked"
			description="The ring and the filled button point at the same card, and there is exactly one of each. The action sits on one baseline across cards of unequal length."
			:code="code"
			:react="codeReact"
			canvas
			column
		>
			<div class="cg cg--3" style="width: 100%">
				<EcoPlanCard
					eyebrow="Foundation"
					title="Practice that marks itself"
					price="₹499"
					period="/ month"
					:features="[
						'Daily practice set on the three weak strands',
						'Step-marked instantly, with the worked solution',
						'Weekly progress note to the guardian',
					]"
					@choose="chosen = 'Foundation'"
				/>
				<EcoPlanCard
					picked
					eyebrow="Guided"
					title="A teacher in the loop"
					price="₹1,299"
					period="/ month"
					action-label="Choose Guided"
					:features="[
						'Everything in Foundation',
						'Fortnightly review by the subject teacher',
						'Two live doubt sessions a month',
						'Report card annotated with what to do next',
					]"
					@choose="chosen = 'Guided'"
				/>
				<EcoPlanCard
					eyebrow="Board year"
					title="The last mile"
					price="₹2,499"
					period="/ month"
					:features="[
						'Everything in Guided',
						'Full board paper every fortnight, marked',
						'Chapter-wise revision plan to the exam date',
					]"
					@choose="chosen = 'Board year'"
				/>
			</div>
			<p v-if="chosen" class="caption" style="margin: 0; color: var(--text-secondary)">Chose {{ chosen }}</p>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
