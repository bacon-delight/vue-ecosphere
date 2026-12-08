<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { EcoButton, EcoProgressSteps, type EcoStep } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const TITLES = ["Upload the file", "Read the pages", "Extract prices", "Review changes", "Publish the price list"];
const DESC = "Find each product's price, unit and pack size, with the wording it came from.";

/* A live run: the count climbs while you watch. */
const read = ref(312);
let timer: ReturnType<typeof setInterval> | undefined;
const running = ref(false);
function start() {
	if (timer) return;
	running.value = true;
	timer = setInterval(() => {
		read.value = Math.min(480, read.value + 24);
		if (read.value >= 480) stop();
	}, 1500);
}
function stop() {
	clearInterval(timer);
	timer = undefined;
	running.value = false;
}
function reset() {
	stop();
	read.value = 312;
}
onBeforeUnmount(stop);

const live = computed<EcoStep[]>(() =>
	TITLES.map((title, i) =>
		i === 2
			? {
					title,
					description: DESC,
					count: `${read.value} of 480 rows read`,
					done: read.value,
					total: 480,
					details: ["120 restored from saved progress", `Working on: pages ${19 + Math.floor((read.value - 312) / 24)}–24`],
				}
			: { title },
	),
);

const stopped: EcoStep[] = TITLES.map((title, i) =>
	i === 2
		? { title, state: "error", description: DESC, count: "312 of 480 rows read", done: 312, total: 480, details: ["Page 21 could not be read. The rows read so far are saved."] }
		: { title },
);
const retry: EcoStep[] = TITLES.map((title, i) =>
	i === 2 ? { title, state: "retry", description: DESC, count: "312 of 480 rows read", done: 312, total: 480 } : { title },
);
const stale: EcoStep[] = TITLES.map((title, i) =>
	i === 2
		? { title, state: "stale", description: DESC, count: "312 of 480 rows read", done: 312, total: 480, details: ["No update for 3 minutes. These are the last recorded counts."] }
		: { title },
);
const plain: EcoStep[] = TITLES.map((title) => ({ title }));
const unknown: EcoStep[] = TITLES.map((title) => ({ title, state: "unknown" }));

const FORM = ["Choose a supplier", "Upload the catalogue", "Map the columns", "Check prices", "Publish"];
const formStep = ref(2);
// "Check prices" is optional, so the form lets people skip ahead to it: it links while upcoming too.
const formSteps = computed<EcoStep[]>(() => FORM.map((title, i) => ({ title, href: `#step-${i + 1}`, reachable: i === 3 })));

const liveCode = `<EcoProgressSteps
  label="Catalogue import progress"
  :current="2"
  :steps="[
    { title: 'Upload the file' },
    { title: 'Read the pages' },
    { title: 'Extract prices',
      description: 'Find each product\\'s price, unit and pack size, with the wording it came from.',
      count: '312 of 480 rows read', done: 312, total: 480,
      details: ['120 restored from saved progress', 'Working on: pages 19–24'] },
    { title: 'Review changes' },
    { title: 'Publish the price list' },
  ]"
  foot="Counts describe the current step. Earlier steps are inferred from the recorded stage, and no finish time is estimated."
/>`;
const liveCodeReact = `<EcoProgressSteps
  label="Catalogue import progress"
  current={2}
  steps={[
    { title: "Upload the file" },
    { title: "Read the pages" },
    { title: "Extract prices",
      description: "Find each product's price, unit and pack size, with the wording it came from.",
      count: "312 of 480 rows read", done: 312, total: 480,
      details: ["120 restored from saved progress", "Working on: pages 19–24"] },
    { title: "Review changes" },
    { title: "Publish the price list" },
  ]}
  foot="Counts describe the current step. Earlier steps are inferred from the recorded stage, and no finish time is estimated."
/>`;

const stateCode = `<!-- Stopped, waiting to retry and last reported are still the current step -->
{ title: 'Extract prices', state: 'error', count: '312 of 480 rows read', done: 312, total: 480,
  details: ['Page 21 could not be read. The rows read so far are saved.'] }
{ title: 'Extract prices', state: 'retry', … }   // with note="Waiting to retry from the last recorded step…"
{ title: 'Extract prices', state: 'stale', … }`;
const stateCodeReact = `// Stopped, waiting to retry and last reported are still the current step
{ title: "Extract prices", state: "error", count: "312 of 480 rows read", done: 312, total: 480,
  details: ["Page 21 could not be read. The rows read so far are saved."] }
{ title: "Extract prices", state: "retry", … }   // with note="Waiting to retry from the last recorded step…"
{ title: "Extract prices", state: "stale", … }`;

const queuedCode = `<EcoProgressSteps :steps="steps" note-icon="hourglass-line"
  note="Waiting for a worker to start. Nothing has been read yet." />`;
const queuedCodeReact = `<EcoProgressSteps steps={steps} noteIcon="hourglass-line"
  note="Waiting for a worker to start. Nothing has been read yet." />`;

const hCode = `<EcoProgressSteps horizontal label="New price list" :current="step" :steps="[
  { title: 'Choose a supplier', to: { name: 'price-list-supplier' } },
  { title: 'Upload the catalogue', to: { name: 'price-list-upload' } },
  { title: 'Map the columns', to: { name: 'price-list-columns' } },
  { title: 'Check prices', to: { name: 'price-list-check' }, reachable: true },
  { title: 'Publish' },
]" />`;
const hCodeReact = `<EcoProgressSteps horizontal label="New price list" as={Link} current={step} steps={[
  { title: "Choose a supplier", to: "/price-lists/new/supplier" },
  { title: "Upload the catalogue", to: "/price-lists/new/upload" },
  { title: "Map the columns", to: "/price-lists/new/columns" },
  { title: "Check prices", to: "/price-lists/new/check", reachable: true },
  { title: "Publish" },
]} />`;

const rows = [
	{ name: "steps", type: "EcoStep[]", description: "{ title, state?, description?, count?, done?, total?, details?, badge?, href?, to?, reachable? }. Only the current step shows description, count, bar and details." },
	{ name: "step.href / step.to", type: "string / string | RouteLocationRaw", description: "Horizontal only: where a complete step links back to. `to` renders through RouterLink when vue-router is installed (a string falls back to a plain link without it).", react: { type: "string / string | object", description: "Horizontal only: where a complete step links back to. With as (your router's Link) on EcoProgressSteps, a step with to renders it; without as, a string to becomes the href." } },
	{ name: "step.reachable", type: "boolean", default: "false", description: "Horizontal only: an upcoming step the form lets people skip ahead to; with href or to it links too, keeping its number." },
	{ name: "current", type: "number", default: "-1", description: "Index of the current step. Earlier steps are done, later upcoming. -1: nothing started." },
	{ name: "step.state", type: '"done" | "current" | "upcoming" | "error" | "retry" | "stale" | "unknown"', description: "Explicit state. error = Stopped here, retry = Waiting to retry, stale = Last reported, unknown = Not recorded." },
	{ name: "label", type: "string", description: "Accessible name of the list." },
	{ name: "horizontal", type: "boolean", default: "false", description: "Numbered row for a multi-step form (steps--h in a nav). Complete steps with href or to become links, and so do reachable upcoming steps." },
	{ name: "note / noteIcon", type: "string", default: '— / "information-line"', description: "Explanation above the list when the markers cannot say it (#note slot).", react: { type: "ReactNode / string", description: "Explanation above the list when the markers cannot say it: text or a node." } },
	{ name: "foot", type: "string", description: "What the counts cover, or when it finished (#foot slot).", react: { type: "ReactNode", description: "What the counts cover, or when it finished: text or a node." } },
];
</script>

<template>
	<DocPage
		group="Navigation"
		title="Progress steps"
		summary="The ordered steps of a long-running job, each with a state marker and badge; only the current step carries live counts. Replaces Stepper."
		:components="['EcoProgressSteps']"
	>
		<DemoBlock
			title="Running: the current step, with live counts"
			description="The live block stays in the DOM and changes its text, so screen readers announce it. The bar is drawn only from a real count."
			:code="liveCode"
			:react="liveCodeReact"
			column
		>
			<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px">
				<EcoButton variant="primary" size="sm" icon="play-line" :disabled="running || read >= 480" @click="start">Resume import</EcoButton>
				<EcoButton size="sm" :disabled="!running" @click="stop">Pause</EcoButton>
				<EcoButton variant="tertiary" size="sm" @click="reset">Reset</EcoButton>
			</div>
			<EcoProgressSteps
				style="max-width: 400px"
				label="Catalogue import progress"
				:current="read >= 480 ? 3 : 2"
				:steps="live"
				foot="Counts describe the current step. Earlier steps are inferred from the recorded stage, and no finish time is estimated."
			/>
		</DemoBlock>

		<DemoBlock title="Stopped at a step" :code="stateCode" :react="stateCodeReact" column>
			<EcoProgressSteps style="max-width: 400px" label="Catalogue import progress" :current="2" :steps="stopped" />
		</DemoBlock>

		<DemoBlock title="Waiting to retry" column>
			<EcoProgressSteps
				style="max-width: 400px"
				label="Catalogue import progress"
				:current="2"
				:steps="retry"
				note-icon="restart-line"
				note="Waiting to retry from the last recorded step. Saved progress is restored when the retry starts."
			/>
		</DemoBlock>

		<DemoBlock title="Last reported: no recent update" column>
			<EcoProgressSteps style="max-width: 400px" label="Catalogue import progress" :current="2" :steps="stale" />
		</DemoBlock>

		<DemoBlock title="Queued: not started yet" description="Every step is upcoming and none carries aria-current." :code="queuedCode" :react="queuedCodeReact" column>
			<EcoProgressSteps
				style="max-width: 400px"
				label="Catalogue import progress"
				:steps="plain"
				note-icon="hourglass-line"
				note="Waiting for a worker to start. Nothing has been read yet."
			/>
		</DemoBlock>

		<DemoBlock title="Unknown: steps not recorded" column>
			<EcoProgressSteps style="max-width: 400px" label="Catalogue import progress" :steps="unknown">
				<template #note>Step progress was not recorded for this run. Last reported task: <b>Matching product codes</b>.</template>
			</EcoProgressSteps>
		</DemoBlock>

		<DemoBlock title="Finished" column>
			<EcoProgressSteps style="max-width: 400px" label="Catalogue import progress" :current="5" :steps="plain" foot="Finished on 18 Nov at 09:40. 480 prices published." />
		</DemoBlock>

		<DemoBlock
			title="Horizontal: a five-step form"
			description="Complete steps link back to their own URL (through the router with `to`). An optional step the form lets people skip ahead to is `reachable` and links while upcoming. Below 640px only the current title shows."
			:code="hCode"
			:react="hCodeReact"
			column
		>
			<EcoProgressSteps horizontal label="New price list" :current="formStep" :steps="formSteps" />
			<div style="display: flex; gap: 8px; margin-top: 8px">
				<EcoButton size="sm" :disabled="formStep === 0" @click="formStep--">Back</EcoButton>
				<EcoButton variant="primary" size="sm" :disabled="formStep === 4" @click="formStep++">Continue</EcoButton>
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
