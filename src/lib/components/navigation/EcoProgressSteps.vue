<script setup lang="ts">
/**
 * ProgressSteps — the ordered steps of a long-running job, each with a state marker and badge;
 * only the current step carries its description and live counts. `horizontal` lays the list
 * out as a compact numbered row for a multi-step form. It does not poll or infer anything:
 * derive each state from what the job recorded, and never show a percentage it did not measure.
 * Replaces the old Stepper.
 */
import { computed } from "vue";
import type { EcoStep, EcoStepState } from "./types";

defineOptions({ name: "EcoProgressSteps" });

const props = withDefaults(
	defineProps<{
		steps: EcoStep[];
		/** Index of the current step. Omit (or -1) when nothing has started: every step is upcoming. */
		current?: number;
		/** Accessible name of the list ("Catalogue import progress"). */
		label?: string;
		/** Horizontal numbered row for a form (`steps--h`, wrapped in `nav`). */
		horizontal?: boolean;
		/** Explanation above the list (`steps__note`) when the markers cannot say it. */
		note?: string;
		noteIcon?: string;
		/** Footnote under the list (`steps__foot`). */
		foot?: string;
	}>(),
	{ current: -1, horizontal: false, noteIcon: "information-line" },
);

interface StateLook {
	mod?: string;
	icon?: string;
	badge: string;
	tone: string;
	bar?: string;
	isCurrent: boolean;
}

const LOOK: Record<EcoStepState, StateLook> = {
	done: { mod: "steps__item--done", icon: "ri-check-line", badge: "Complete", tone: "badge--neutral", isCurrent: false },
	current: { icon: "ri-loader-4-line", badge: "In progress", tone: "badge--accent", isCurrent: true },
	upcoming: { badge: "Upcoming", tone: "badge--neutral", isCurrent: false },
	error: { mod: "steps__item--stopped", icon: "ri-close-line", badge: "Stopped here", tone: "badge--danger", bar: "bar--bad", isCurrent: true },
	retry: { mod: "steps__item--retry", icon: "ri-restart-line", badge: "Waiting to retry", tone: "badge--warning", bar: "bar--warn", isCurrent: true },
	stale: { mod: "steps__item--stale", icon: "ri-time-line", badge: "Last reported", tone: "badge--neutral", isCurrent: true },
	unknown: { mod: "steps__item--unknown", icon: "ri-question-line", badge: "Not recorded", tone: "badge--quiet", isCurrent: false },
};

function stateOf(s: EcoStep, i: number): EcoStepState {
	if (s.state) return s.state;
	if (props.current < 0) return "upcoming";
	return i < props.current ? "done" : i === props.current ? "current" : "upcoming";
}

const rows = computed(() =>
	props.steps.map((s, i) => {
		const state = stateOf(s, i);
		const look = LOOK[state];
		const pct = s.total && s.total > 0 && s.done != null ? Math.min(100, Math.max(0, (s.done / s.total) * 100)) : null;
		return { s, i, state, look, pct };
	}),
);
</script>

<template>
	<nav v-if="horizontal" class="steps steps--h" :aria-label="label">
		<ol class="steps__list">
			<li
				v-for="r in rows"
				:key="r.i"
				class="steps__item"
				:class="{ 'steps__item--done': r.state === 'done' }"
				:aria-current="r.look.isCurrent ? 'step' : undefined"
			>
				<a v-if="r.state === 'done' && r.s.href" class="steps__lnk" :href="r.s.href"
					><span class="steps__mk" aria-hidden="true"><i class="ri-check-line"></i></span><span class="steps__t">{{ r.s.title }}</span><span class="sr"> (complete)</span></a
				>
				<template v-else-if="r.state === 'done'"
					><span class="steps__mk" aria-hidden="true"><i class="ri-check-line"></i></span><span class="steps__t">{{ r.s.title }}</span><span class="sr"> (complete)</span></template
				>
				<template v-else
					><span class="steps__mk" aria-hidden="true">{{ r.i + 1 }}</span><span class="steps__t">{{ r.s.title }}</span></template
				>
			</li>
		</ol>
	</nav>
	<div v-else class="steps">
		<p v-if="note || $slots.note" class="steps__note">
			<i :class="noteIcon.startsWith('ri-') ? noteIcon : `ri-${noteIcon}`" aria-hidden="true"></i><span><slot name="note">{{ note }}</slot></span>
		</p>
		<ol class="steps__list" :aria-label="label">
			<li
				v-for="r in rows"
				:key="r.i"
				class="steps__item"
				:class="r.look.mod"
				:aria-current="r.look.isCurrent ? 'step' : undefined"
			>
				<span class="steps__mk" aria-hidden="true"><i v-if="r.look.icon" :class="r.look.icon"></i></span>
				<div class="steps__b">
					<div class="steps__top">
						<p class="steps__t">{{ r.s.title }}</p>
						<span class="badge" :class="r.look.tone">{{ r.s.badge ?? r.look.badge }}</span>
					</div>
					<template v-if="r.look.isCurrent">
						<p v-if="r.s.description" class="steps__d">{{ r.s.description }}</p>
						<div class="steps__live" aria-live="polite">
							<p v-if="r.s.count" class="steps__n">{{ r.s.count }}</p>
							<span v-if="r.pct != null" class="bar" :class="r.look.bar" aria-hidden="true"><span :style="{ width: `${r.pct}%` }"></span></span>
							<p v-for="(x, xi) in r.s.details ?? []" :key="xi" class="steps__x">{{ x }}</p>
						</div>
					</template>
				</div>
			</li>
		</ol>
		<p v-if="foot || $slots.foot" class="steps__foot"><slot name="foot">{{ foot }}</slot></p>
	</div>
</template>
