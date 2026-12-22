<script setup lang="ts">
/**
 * Tour — a guided walk through a page, one step card at a time, for showing someone around the
 * first time. The host owns the steps and `v-model:open` / `v-model:step`; `finish` (the last step's
 * button) and `skip` (the Skip button or Escape) say how the user left, so it can be remembered.
 * Keep it short, and mark an opening "welcome" card `intro` so it is not counted as a step.
 * A step's `audio` clip plays only once the user has pressed a button of the tour, and `v-model:muted`
 * turns narration off; the step's text is its caption.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import { useScrollable } from "../../composables/useScrollable";
import { useModalOverlay } from "./overlay";
import { holeRect, placeTour, type TourRect, type TourSide } from "./tourPosition";
import type { EcoTourStep } from "./types";

defineOptions({ name: "EcoTour" });

const props = withDefaults(
	defineProps<{
		steps: EcoTourStep[];
		nextLabel?: string;
		backLabel?: string;
		/** The last step's commit button. */
		doneLabel?: string;
		skipLabel?: string;
		/** `{n}` is the current step and `{total}` the number of steps; intro cards are not counted. */
		progressLabel?: string;
		/** Name of the sound switch while narration is on. */
		muteLabel?: string;
		/** Name of the sound switch while narration is off. */
		unmuteLabel?: string;
		/** How long, in ms, to wait for a step's target to appear. */
		targetTimeout?: number;
		/** Runs before a step shows, e.g. to open the page or panel its target is on. */
		beforeStep?: (index: number, step: EcoTourStep) => void | Promise<void>;
	}>(),
	{
		nextLabel: "Next",
		backLabel: "Back",
		doneLabel: "Done",
		skipLabel: "Skip tour",
		progressLabel: "Step {n} of {total}",
		muteLabel: "Turn narration off",
		unmuteLabel: "Turn narration on",
		targetTimeout: 2000,
	},
);

const open = defineModel<boolean>("open", { default: false });
const step = defineModel<number>("step", { default: 0 });
const muted = defineModel<boolean>("muted", { default: false });
const emit = defineEmits<{ finish: []; skip: [index: number] }>();

const panel = ref<HTMLElement | null>(null);
const nextButton = ref<HTMLButtonElement | null>(null);
const said = ref<HTMLElement | null>(null);
const titleId = useEcoId("tour-t");
const textId = useEcoId("tour-b");
const progressId = useEcoId("tour-n");

/*
 * The index of the step on the card, kept apart from the `step` model: it moves only once
 * `beforeStep` has settled.
 */
const index = ref(step.value);
/* False until a first card may show, so a slow `beforeStep` cannot lock a page with nothing on it. */
const ready = ref(false);
const pending = ref(false);
/* Counts the cards shown, so each one looks its target up afresh. */
const visit = ref(0);
/* Guards against a `beforeStep` that settles after another step change, a close or an unmount. */
let turn = 0;
/* The element the card points at, the lookup waiting for it and the loop watching where it is. */
let target: HTMLElement | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let frame = 0;
/* How many frames a target must hold still to count as at rest. */
const REST_FRAMES = 5;
/* Where the card and the cut-out are. Kept after closing, so both fade out where they were. */
const spot = ref<{ top: number; left: number; side: TourSide; hole: TourRect | null } | null>(null);

/* One element for every clip, made on first need: a browser may have no `Audio` at all. */
let audio: HTMLAudioElement | null = null;
/* Set by Next, Back or the sound switch since the tour opened: browsers block unasked-for sound. */
let touched = false;

function hush() {
	audio?.pause();
}
/* Play the clip of the step on the card, from its start. */
function narrate() {
	const clip = props.steps[index.value]?.audio;
	if (!clip || muted.value || !touched || pending.value) return;
	try {
		audio ??= new Audio();
		audio.src = clip;
		audio.play().catch(() => {});
	} catch {
		/* No sound here: the text is the caption. */
	}
}
watch(muted, (off) => (off ? hush() : narrate()));

/* The overlay locks scrolling and takes the keyboard, so it opens only with a step to show. */
const active = computed(() => open.value && ready.value && !!props.steps[index.value]);
/* Reopened while still fading out: the old card must not stand in for the one on its way. */
const opening = computed(() => open.value && pending.value && !ready.value);

function show(to: number) {
	pending.value = false;
	// A new opening starts with no place, not the last one's.
	if (!ready.value) spot.value = null;
	index.value = to;
	ready.value = true;
	visit.value++;
	narrate();
}

async function settle(to: number, next: EcoTourStep) {
	try {
		await props.beforeStep?.(to, next);
	} catch {
		/* The step shows anyway: at worst its target is not found and the card is centred. */
	}
	await nextTick();
}

function arrive() {
	const mine = ++turn;
	clearTimeout(timer);
	pending.value = false;
	// Whatever is playing belongs to the step being left.
	hush();
	if (!open.value) touched = false;
	const to = step.value;
	const next = props.steps[to];
	if (!open.value || !next) {
		if (open.value) index.value = to;
		ready.value = false;
		return;
	}
	if (!props.beforeStep) return show(to);
	pending.value = true;
	settle(to, next).then(() => {
		if (mine === turn) show(to);
	});
}
watch([open, step, () => !!props.steps[step.value]], arrive);
onMounted(arrive);

/* What the card shows. It holds its last value once inactive, so it can fade out unchanged. */
const card = computed<{ step: EcoTourStep; first: boolean; last: boolean; narrated: boolean; progress: string } | null>(
	(previous) => {
		if (!active.value) return previous ?? null;
		const current = props.steps[index.value];
		const counted = (list: EcoTourStep[]) => list.filter((s) => !s.intro).length;
		return {
			step: current,
			first: index.value === 0,
			last: index.value === props.steps.length - 1,
			narrated: props.steps.some((s) => !!s.audio),
			progress: current.intro
				? ""
				: props.progressLabel
						.replace("{n}", String(counted(props.steps.slice(0, index.value + 1))))
						.replace("{total}", String(counted(props.steps))),
		};
	},
);

/* Long text scrolls under the footer, so then it takes a place in the tab order. */
const scrollable = useScrollable(said, () => card.value);
/* Before the DOM drops it from the tab order: focus on it would be lost. */
watch(scrollable, (on) => {
	if (!on && active.value && document.activeElement === said.value) nextButton.value?.focus({ preventScroll: true });
});

/*
 * A second click can land before the host's `open` comes back false, and must not report twice.
 * Released after the update, so a host that keeps the tour open does not leave dead buttons.
 */
let leaving = false;
function leave(report: () => void) {
	if (!active.value || leaving) return;
	leaving = true;
	report();
	open.value = false;
	nextTick(() => (leaving = false));
}
function skip() {
	leave(() => emit("skip", index.value));
}
/* A press on Next or Back: it allows sound, and ends the current clip without waiting. */
function press() {
	touched = true;
	hush();
}
function next() {
	if (!active.value || pending.value) return;
	press();
	if (card.value?.last) leave(() => emit("finish"));
	else step.value = index.value + 1;
}
function back() {
	if (!active.value || pending.value) return;
	press();
	step.value = index.value - 1;
}
function toggleSound() {
	if (!active.value) return;
	touched = true;
	muted.value = !muted.value;
}

const { rendered, shown } = useModalOverlay(active, panel, {
	onEscape: skip,
	skipInitial: ".tour__said, .tour__skip, .tour__back, .tour__snd",
});

function find(wanted: EcoTourStep["target"]): HTMLElement | null {
	try {
		if (typeof wanted === "string") return document.querySelector<HTMLElement>(wanted);
		return (typeof wanted === "function" ? wanted() : wanted) ?? null;
	} catch {
		return null; // A selector that does not parse, or a function that throws.
	}
}
function visible(el: HTMLElement) {
	if (!el.isConnected || !el.getClientRects().length) return false;
	const { width, height } = el.getBoundingClientRect();
	return width > 0 && height > 0;
}

function place() {
	const el = panel.value;
	if (!active.value || !el) return;
	if (target && !visible(target)) {
		// While the next step is on its way, the card stays as it is.
		if (!pending.value) aim();
		return;
	}
	const viewport = { width: window.innerWidth, height: window.innerHeight };
	const rect = target?.getBoundingClientRect() ?? null;
	// The offset size, which the opening transition's scale does not shrink.
	const size = { width: el.offsetWidth, height: el.offsetHeight };
	spot.value = {
		...placeTour(rect, size, viewport, card.value?.step.placement),
		hole: rect && holeRect(rect, viewport),
	};
}

function scrollToTarget(el: HTMLElement) {
	const r = el.getBoundingClientRect();
	if (r.top < 0 || r.left < 0 || r.bottom > window.innerHeight || r.right > window.innerWidth)
		el.scrollIntoView({ block: "center", inline: "nearest" });
}
function whereabouts(el: HTMLElement) {
	if (!visible(el)) return "gone";
	const { top, left, width, height } = el.getBoundingClientRect();
	return `${top} ${left} ${width} ${height}`;
}

/*
 * A target can move or go with no event to say so (a drawer sliding in, content loading above it),
 * so it is looked at every frame, and the card is placed again only when something changed.
 */
function follow(el: HTMLElement) {
	if (typeof requestAnimationFrame !== "function") return; // Some test DOMs.
	let last = whereabouts(el);
	let still = 0;
	const tick = () => {
		// Booked first: placing may drop this target, which cancels it.
		frame = requestAnimationFrame(tick);
		const now = whereabouts(el);
		if (now !== last) {
			last = now;
			still = 0;
			place();
		} else if (++still === REST_FRAMES && now !== "gone" && !pending.value) {
			// Come to rest, perhaps out of view. Once per rest, so a target too big to fit is left be.
			scrollToTarget(el);
		}
	};
	frame = requestAnimationFrame(tick);
}

function spotlight(el: HTMLElement) {
	target = el;
	scrollToTarget(el);
	follow(el);
	place();
}

function unaim() {
	clearTimeout(timer);
	if (frame) cancelAnimationFrame(frame);
	target = null;
}

/* Look up the card's target; while it is missing, show the card centred and keep looking. */
function aim() {
	unaim();
	const wanted = card.value?.step.target;
	let waited = 0;
	const look = (first: boolean) => {
		const el = wanted ? find(wanted) : null;
		if (el && visible(el)) return spotlight(el);
		if (first) place();
		if (!wanted || waited >= props.targetTimeout) return;
		waited += 100;
		timer = setTimeout(look, 100, false);
	};
	look(true);
}

/* After the DOM has the card's new text: its size changes from step to step. */
watch(
	[visit, card, panel],
	([shownNow], [shownBefore]) => {
		if (!active.value) return;
		if (shownNow !== shownBefore) aim();
		else place();
	},
	{ flush: "post" },
);

function listen(on: boolean) {
	const method = on ? "addEventListener" : "removeEventListener";
	window[method]("resize", place);
	window[method]("scroll", place, { capture: true, passive: true });
}
/* `active` turns true only in the browser. */
watch(active, (on) => {
	listen(on);
	if (!on) unaim();
});
onBeforeUnmount(() => {
	turn++;
	hush();
	if (typeof window === "undefined") return;
	listen(false);
	unaim();
});

/*
 * A step change can remove the focused button (Back, on the first step): put focus back in the
 * card. Only when it was lost, never out of something else that `beforeStep` opened.
 */
watch(
	index,
	() => {
		// The next step's text is read from its start.
		if (said.value) said.value.scrollTop = 0;
		const lost = !document.activeElement || document.activeElement === document.body;
		if (active.value && lost) nextButton.value?.focus({ preventScroll: true });
	},
	{ flush: "post" },
);
</script>

<template>
	<Teleport to="body">
		<template v-if="rendered && card && !opening">
			<div class="tour__scrim" :class="{ 'is-open': shown, 'tour__scrim--full': !spot?.hole }"></div>
			<div
				v-if="spot?.hole"
				class="tour__hole"
				:class="{ 'is-open': shown }"
				:style="{
					top: `${spot.hole.top}px`,
					left: `${spot.hole.left}px`,
					width: `${spot.hole.width}px`,
					height: `${spot.hole.height}px`,
				}"
				aria-hidden="true"
			></div>
			<div
				ref="panel"
				class="tour"
				:class="[spot && `tour--${spot.side}`, { 'is-open': shown }]"
				:style="spot && { top: `${spot.top}px`, left: `${spot.left}px` }"
				role="dialog"
				aria-modal="true"
				:aria-labelledby="titleId"
				:aria-describedby="card.progress ? `${textId} ${progressId}` : textId"
				tabindex="-1"
			>
				<!-- Announced as a whole on a step change: focus stays on a button whose name may not change. -->
				<div
					ref="said"
					class="tour__said"
					:tabindex="scrollable ? 0 : undefined"
					:role="scrollable ? 'group' : undefined"
					:aria-labelledby="scrollable ? titleId : undefined"
					aria-live="polite"
					aria-atomic="true"
				>
					<h2 :id="titleId" class="tour__t">{{ card.step.title }}</h2>
					<p :id="textId" class="tour__b">{{ card.step.text }}</p>
					<span v-if="card.progress" :id="progressId" class="tour__n">{{ card.progress }}</span>
				</div>
				<div class="tour__f">
					<button class="btn btn--tertiary btn--sm tour__skip" type="button" @click="skip">
						{{ card.step.skipLabel ?? skipLabel }}
					</button>
					<button
						v-if="card.narrated"
						class="iconbtn iconbtn--sm tour__snd"
						type="button"
						:aria-label="muted ? unmuteLabel : muteLabel"
						@click="toggleSound"
					>
						<i :class="muted ? 'ri-volume-mute-line' : 'ri-volume-up-line'" aria-hidden="true"></i>
					</button>
					<button v-if="!card.first" class="btn btn--secondary btn--sm tour__back" type="button" @click="back">
						{{ backLabel }}
					</button>
					<button ref="nextButton" class="btn btn--primary btn--sm tour__next" type="button" @click="next">
						{{ card.step.nextLabel ?? (card.last ? doneLabel : nextLabel) }}
					</button>
				</div>
			</div>
		</template>
	</Teleport>
</template>
