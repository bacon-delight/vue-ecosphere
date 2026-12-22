<script setup lang="ts">
/**
 * Tour — a guided walk through a page, one step card at a time, for showing someone around the
 * first time. The host owns the steps and `v-model:open` / `v-model:step`; `finish` (the last step's
 * button) and `skip` (the Skip button or Escape) say how the user left, so it can be remembered.
 * Keep it short, and mark an opening "welcome" card `intro` so it is not counted as a step.
 */
import { computed, nextTick, ref, watch } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import { useModalOverlay } from "./overlay";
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
defineModel<boolean>("muted", { default: false });
const emit = defineEmits<{ finish: []; skip: [index: number] }>();

const panel = ref<HTMLElement | null>(null);
const nextButton = ref<HTMLButtonElement | null>(null);
const titleId = useEcoId("tour-t");
const textId = useEcoId("tour-b");
const progressId = useEcoId("tour-n");

/* The index of the step on the card, kept apart from the `step` model: what is shown may lag it. */
const index = ref(step.value);
watch(step, (v) => (index.value = v), { flush: "sync" });

/* The overlay locks scrolling and takes the keyboard, so it opens only with a step to show. */
const active = computed(() => open.value && !!props.steps[index.value]);

/* What the card shows. It holds its last value once inactive, so it can fade out unchanged. */
const card = computed<{ step: EcoTourStep; first: boolean; last: boolean; progress: string } | null>(
	(previous) => {
		if (!active.value) return previous ?? null;
		const current = props.steps[index.value];
		const counted = (list: EcoTourStep[]) => list.filter((s) => !s.intro).length;
		return {
			step: current,
			first: index.value === 0,
			last: index.value === props.steps.length - 1,
			progress: current.intro
				? ""
				: props.progressLabel
						.replace("{n}", String(counted(props.steps.slice(0, index.value + 1))))
						.replace("{total}", String(counted(props.steps))),
		};
	},
);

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
function next() {
	if (!active.value) return;
	if (card.value?.last) leave(() => emit("finish"));
	else step.value = index.value + 1;
}
function back() {
	if (active.value) step.value = index.value - 1;
}

const { rendered, shown } = useModalOverlay(active, panel, {
	onEscape: skip,
	skipInitial: ".tour__skip, .tour__back, .tour__snd",
});

/* A step change can remove the focused button (Back, on the first step): keep focus in the card. */
watch(
	index,
	() => {
		if (active.value && panel.value && !panel.value.contains(document.activeElement))
			nextButton.value?.focus({ preventScroll: true });
	},
	{ flush: "post" },
);
</script>

<template>
	<Teleport to="body">
		<template v-if="rendered && card">
			<div class="tour__scrim" :class="{ 'is-open': shown }"></div>
			<div
				ref="panel"
				class="tour"
				:class="{ 'is-open': shown }"
				role="dialog"
				aria-modal="true"
				:aria-labelledby="titleId"
				:aria-describedby="card.progress ? `${textId} ${progressId}` : textId"
				tabindex="-1"
			>
				<!-- Announced as a whole on a step change: focus stays on a button whose name may not change. -->
				<div class="tour__said" aria-live="polite" aria-atomic="true">
					<h2 :id="titleId" class="tour__t">{{ card.step.title }}</h2>
					<p :id="textId" class="tour__b">{{ card.step.text }}</p>
					<span v-if="card.progress" :id="progressId" class="tour__n">{{ card.progress }}</span>
				</div>
				<div class="tour__f">
					<button class="btn btn--tertiary btn--sm tour__skip" type="button" @click="skip">
						{{ card.step.skipLabel ?? skipLabel }}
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
