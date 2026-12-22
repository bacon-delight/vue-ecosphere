<script setup lang="ts">
import { computed, ref } from "vue";
import { EcoButton, EcoNotice, EcoSearchField, EcoSegmented, EcoTour, type EcoTourStep } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

/* Three steps over the demo's own controls. */
const basicOpen = ref(false);
const basicStep = ref(0);
const basicLeft = ref("");
const query = ref("");
const basicSteps: EcoTourStep[] = [
	{ title: "Find anyone", text: "Search by name or email. The list narrows as you type.", target: '[data-tour="search"]' },
	{ title: "Keep a copy", text: "Export downloads the list you see as a spreadsheet.", target: '[data-tour="export"]' },
	{ title: "Add a person", text: "New people get an email with a link to sign in.", target: '[data-tour="add"]' },
];
function startBasic() {
	basicLeft.value = "";
	basicStep.value = 0;
	basicOpen.value = true;
}

/* An opening card before the first counted step. */
const introOpen = ref(false);
const introStep = ref(0);
const introLeft = ref("");
const introSteps: EcoTourStep[] = [
	{
		title: "Welcome to your workspace",
		text: "Two short steps show where your work arrives.",
		intro: true,
		nextLabel: "Start tour",
		skipLabel: "Not now",
	},
	{ title: "Your inbox", text: "Requests waiting on you are listed here.", target: '[data-tour="inbox"]' },
	{ title: "Your settings", text: "Choose how often you hear about them.", target: '[data-tour="settings"]' },
];
function startIntro() {
	introLeft.value = "";
	introStep.value = 0;
	introOpen.value = true;
}

/* A tour across two "pages". The preview swaps a panel where an app would push a route. */
const VIEWS = [
	{ value: "people", label: "People" },
	{ value: "reports", label: "Reports" },
];
const view = ref("people");
const moveOpen = ref(false);
const moveStep = ref(0);
const moveSteps: EcoTourStep[] = [
	{ title: "Your people", text: "Everyone with access is listed on this page.", target: '[data-tour="people"]' },
	{ title: "Weekly reports", text: "The tour opened Reports for you. Each Monday a new one lands here.", target: '[data-tour="reports"]' },
];
function openView(index: number) {
	view.value = index === 1 ? "reports" : "people";
}
function startMove() {
	moveStep.value = 0;
	moveOpen.value = true;
}

const leftNote = computed(() => (basicLeft.value ? `Last run: ${basicLeft.value}.` : ""));
const introNote = computed(() => (introLeft.value ? `Last run: ${introLeft.value}.` : ""));

const code = `const query = ref("");
const open = ref(false);
const step = ref(0);
const steps: EcoTourStep[] = [
  { title: "Find anyone", text: "Search by name or email. The list narrows as you type.", target: '[data-tour="search"]' },
  { title: "Keep a copy", text: "Export downloads the list you see as a spreadsheet.", target: '[data-tour="export"]' },
  { title: "Add a person", text: "New people get an email with a link to sign in.", target: '[data-tour="add"]' },
];
function start() {
  step.value = 0; // the tour never rewinds it
  open.value = true;
}
function remember() {} // yours: store that this person has seen the tour

<EcoButton @click="start">Take the tour</EcoButton>
<div data-tour="search"><EcoSearchField v-model="query" label="Search people" /></div>
<EcoButton data-tour="export">Export</EcoButton>
<EcoButton data-tour="add" variant="primary">Add person</EcoButton>

<EcoTour v-model:open="open" v-model:step="step" :steps="steps" @finish="remember" @skip="remember" />`;
const codeReact = `const steps: EcoTourStep[] = [
  { title: "Find anyone", text: "Search by name or email. The list narrows as you type.", target: '[data-tour="search"]' },
  { title: "Keep a copy", text: "Export downloads the list you see as a spreadsheet.", target: '[data-tour="export"]' },
  { title: "Add a person", text: "New people get an email with a link to sign in.", target: '[data-tour="add"]' },
];
const [query, setQuery] = useState("");
const [open, setOpen] = useState(false);
const [step, setStep] = useState(0);
function start() {
  setStep(0); // the tour never rewinds it
  setOpen(true);
}
function remember() {} // yours: store that this person has seen the tour

<EcoButton onClick={start}>Take the tour</EcoButton>
<div data-tour="search"><EcoSearchField value={query} onChange={setQuery} label="Search people" /></div>
<EcoButton data-tour="export">Export</EcoButton>
<EcoButton data-tour="add" variant="primary">Add person</EcoButton>

<EcoTour open={open} onOpenChange={setOpen} step={step} onStepChange={setStep} steps={steps} onFinish={remember} onSkip={remember} />`;

const introCode = `const steps: EcoTourStep[] = [
  {
    title: "Welcome to your workspace",
    text: "Two short steps show where your work arrives.",
    intro: true, // not counted in "Step n of m"
    nextLabel: "Start tour",
    skipLabel: "Not now",
  },
  {
    title: "Your inbox",
    text: "Requests waiting on you are listed here.",
    target: '[data-tour="inbox"]',
    audio: "/tour/inbox.mp3", // yours: someone reading the text above
  },
  {
    title: "Your settings",
    text: "Choose how often you hear about them.",
    target: '[data-tour="settings"]',
    audio: "/tour/settings.mp3",
  },
];
const open = ref(false);
const step = ref(0);
const muted = ref(false); // the sound switch changes it

<EcoButton @click="step = 0; open = true">Show the welcome</EcoButton>
<EcoButton data-tour="inbox">Inbox</EcoButton>
<EcoButton data-tour="settings">Settings</EcoButton>

<EcoTour v-model:open="open" v-model:step="step" v-model:muted="muted" :steps="steps" />`;
const introCodeReact = `const steps: EcoTourStep[] = [
  {
    title: "Welcome to your workspace",
    text: "Two short steps show where your work arrives.",
    intro: true, // not counted in "Step n of m"
    nextLabel: "Start tour",
    skipLabel: "Not now",
  },
  {
    title: "Your inbox",
    text: "Requests waiting on you are listed here.",
    target: '[data-tour="inbox"]',
    audio: "/tour/inbox.mp3", // yours: someone reading the text above
  },
  {
    title: "Your settings",
    text: "Choose how often you hear about them.",
    target: '[data-tour="settings"]',
    audio: "/tour/settings.mp3",
  },
];
const [open, setOpen] = useState(false);
const [step, setStep] = useState(0);
const [muted, setMuted] = useState(false); // the sound switch changes it

<EcoButton onClick={() => { setStep(0); setOpen(true); }}>Show the welcome</EcoButton>
<EcoButton data-tour="inbox">Inbox</EcoButton>
<EcoButton data-tour="settings">Settings</EcoButton>

<EcoTour open={open} onOpenChange={setOpen} step={step} onStepChange={setStep} muted={muted} onMutedChange={setMuted} steps={steps} />`;

const moveCode = `// In the app's layout, not in a page: the tour, open and step must outlive the route change.
const open = ref(false);
const step = ref(0);
const router = useRouter();
const pages = ["/people", "/reports"]; // one per step

async function openPage(index: number) {
  await router.push(pages[index]);
  await loadPage(pages[index]); // yours: resolves once the page's content is there
}

<EcoTour v-model:open="open" v-model:step="step" :steps="steps" :before-step="openPage" />`;
const moveCodeReact = `// In the app's layout, not in a page: the tour, open and step must outlive the route change.
const [open, setOpen] = useState(false);
const [step, setStep] = useState(0);
const navigate = useNavigate(); // or your router's equivalent
const pages = ["/people", "/reports"]; // one per step

async function openPage(index: number) {
  await navigate(pages[index]);
  await loadPage(pages[index]); // yours: resolves once the page's content is there
}

<EcoTour open={open} onOpenChange={setOpen} step={step} onStepChange={setStep} steps={steps} beforeStep={openPage} />`;

const rows = [
	{ name: "steps", type: "EcoTourStep[]", description: "The cards, in order. With none, or with step past the end, nothing shows." },
	{ name: "v-model:open", type: "boolean", default: "false", description: "Shows the tour. While it is up the page behind takes no clicks and does not scroll, and focus is trapped in the card. Finishing or skipping sets it false and returns focus to the opener." },
	{ name: "v-model:step", type: "number", default: "0", description: "Index of the step, counting intro cards. Next and Back change it; nothing resets it." },
	{ name: "v-model:muted", type: "boolean", default: "false", description: "Turns narration off. The sound switch shows when any step has audio." },
	{ name: "nextLabel", type: "string", default: '"Next"', description: "The button that moves on." },
	{ name: "backLabel", type: "string", default: '"Back"', description: "The button that goes back, from the second card." },
	{ name: "doneLabel", type: "string", default: '"Done"', description: "The last step's button." },
	{ name: "skipLabel", type: "string", default: '"Skip tour"', description: "The button that leaves the tour." },
	{ name: "progressLabel", type: "string", default: '"Step {n} of {total}"', description: "{n} is the current step and {total} the number of steps; intro cards are not counted and show no progress." },
	{ name: "muteLabel", type: "string", default: '"Turn narration off"', description: "Accessible name of the sound switch while narration is on." },
	{ name: "unmuteLabel", type: "string", default: '"Turn narration on"', description: "Accessible name of the sound switch while narration is off." },
	{ name: "targetTimeout", type: "number", default: "2000", description: "How long, in ms, to keep looking for a step's target." },
	{ name: "beforeStep", type: "(index: number, step: EcoTourStep) => void | Promise<unknown>", description: "Runs before a step shows, to open the page or panel its target is on." },
	{ name: "@finish", type: "() => void", description: "The last step's button was pressed." },
	{ name: "@skip", type: "(index: number) => void", description: "Left by the skip button or Escape, with the index of the card it was on." },
];

const stepRows = [
	{ name: "title", type: "string", description: "The card's heading; labels the dialog." },
	{ name: "text", type: "string", description: "The card's text. With audio, this is the clip's caption." },
	{ name: "target", type: "string | Element | (() => Element | null | undefined) | null", description: "What to spotlight: a CSS selector (its first visible match), an element, or a function that returns one. Leave it out for a centred card." },
	{ name: "placement", type: '"auto" | "top" | "bottom" | "start" | "end"', default: '"auto"', description: "Side of the target for the card. auto takes the first of bottom, top, end and start with room, and so does a side you name when it has none; with no room anywhere the card goes to the centre. start and end follow the writing direction: start is the left in English and the right in Arabic. Below 640px the card docks to the top or bottom edge, away from the target." },
	{ name: "audio", type: "string", description: "URL of a narration clip." },
	{ name: "intro", type: "boolean", default: "false", description: "An opening card: left out of “Step n of m”." },
	{ name: "nextLabel", type: "string", description: "This step's own label for the button that moves on." },
	{ name: "skipLabel", type: "string", description: "This step's own label for the skip button." },
];
</script>

<template>
	<DocPage
		group="Feedback & overlays"
		title="Tour"
		summary="A guided walk through a page, one step card at a time, for showing someone around the first time."
		:components="['EcoTour']"
	>
		<!-- For every reader: the page's markdown copy carries the React samples too. -->
		<EcoNotice
			tone="info"
			title="EcoTour is not in react-ecosphere yet."
			text="It ships for Vue first. The React samples and API on this page show how it will look there."
			style="margin-bottom: var(--gap-section)"
		/>

		<DemoBlock title="A three-step tour" description="Each step spotlights a control. Next and Back move between them; Escape skips." :code="code" :react="codeReact">
			<EcoButton variant="secondary" icon="compass-3-line" @click="startBasic">Take the tour</EcoButton>
			<div data-tour="search" style="flex: 1; min-width: 200px"><EcoSearchField v-model="query" label="Search people" placeholder="Search people" /></div>
			<EcoButton data-tour="export" variant="tertiary" icon="download-2-line">Export</EcoButton>
			<EcoButton data-tour="add" variant="primary" icon="user-add-line">Add person</EcoButton>
			<span class="caption" role="status" style="flex-basis: 100%">{{ leftNote }}</span>
			<EcoTour
				v-model:open="basicOpen"
				v-model:step="basicStep"
				:steps="basicSteps"
				@finish="basicLeft = 'finished'"
				@skip="(i) => (basicLeft = `skipped at step ${i + 1}`)"
			/>
		</DemoBlock>

		<DemoBlock
			title="An opening card"
			description="A first step with no target sits in the centre. Mark it intro so it is not counted, and give it its own button labels. The code also gives the other steps narration clips, which this preview leaves out."
			:code="introCode"
			:react="introCodeReact"
		>
			<EcoButton variant="secondary" icon="compass-3-line" @click="startIntro">Show the welcome</EcoButton>
			<EcoButton data-tour="inbox" variant="tertiary" icon="inbox-line">Inbox</EcoButton>
			<EcoButton data-tour="settings" variant="tertiary" icon="settings-3-line">Settings</EcoButton>
			<span class="caption" role="status" style="flex-basis: 100%">{{ introNote }}</span>
			<EcoTour
				v-model:open="introOpen"
				v-model:step="introStep"
				:steps="introSteps"
				@finish="introLeft = 'finished'"
				@skip="(i) => (introLeft = i === 0 ? 'declined' : 'skipped part way')"
			/>
		</DemoBlock>

		<DemoBlock
			title="Moving between pages"
			description="beforeStep opens the page a step is about before its card shows. Put EcoTour, with its open and step, somewhere that outlives the route change, such as the app's layout: in a page, it would go with that page. This preview swaps a panel; the code pushes a route."
			:code="moveCode"
			:react="moveCodeReact"
			column
		>
			<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
				<EcoButton variant="secondary" icon="compass-3-line" @click="startMove">Tour both pages</EcoButton>
				<EcoSegmented v-model="view" :options="VIEWS" label="Page" />
			</div>
			<div v-if="view === 'people'" data-tour="people" style="padding: 14px 16px; border: 1px solid var(--border); border-radius: var(--r-md)">
				<p class="body-sm" style="margin: 0">Adam Woods, Elena Petrova and 14 others have access.</p>
			</div>
			<div v-else data-tour="reports" style="padding: 14px 16px; border: 1px solid var(--border); border-radius: var(--r-md)">
				<p class="body-sm" style="margin: 0">Week 51: 9 requests opened, 12 closed.</p>
			</div>
			<EcoTour v-model:open="moveOpen" v-model:step="moveStep" :steps="moveSteps" :before-step="openView" />
		</DemoBlock>

		<section class="demo">
			<h2 class="display-3 demo__t">What the host looks after</h2>
			<ul class="body" style="padding-left: 18px; max-width: 680px">
				<li>You own <code class="doc-code-inline">step</code>. Set it to 0 before playing a tour again, or it opens where it was left.</li>
				<li>
					<code class="doc-code-inline">beforeStep</code> runs before a step shows. Wait there until the page's content is ready, so that the card opens at its target instead
					of in the centre first. If it rejects, the step still shows. On the first step nothing appears until it settles.
				</li>
				<li>
					A panel that <code class="doc-code-inline">beforeStep</code> opens lies under the tour, which keeps the keyboard, and it stays open when the tour is left. Close it from
					<code class="doc-code-inline">beforeStep</code> on the other steps, and on finish and skip.
				</li>
				<li>
					A target is scrolled into view when its step shows and followed when it moves. If that takes it out of sight, as when content loads above it, it is scrolled back once
					it is still. When it cannot be brought into view, or is not found within <code class="doc-code-inline">targetTimeout</code>, the card is in the centre.
				</li>
				<li>
					A step's text is its clip's caption, for anyone who cannot hear it or has narration off, and it is what a screen reader announces, so the clip should say the same
					thing. Nothing plays until a button in the tour is pressed, so the first card opens in silence.
				</li>
				<li>
					For fields of your own on a step, declare <code class="doc-code-inline">interface MyStep extends EcoTourStep { page: string }</code> and read them from your own array,
					as in <code class="doc-code-inline">steps[index].page</code>.
				</li>
			</ul>
		</section>

		<PropsTable :rows="rows" />
		<PropsTable title="EcoTourStep" :rows="stepRows" />
	</DocPage>
</template>
