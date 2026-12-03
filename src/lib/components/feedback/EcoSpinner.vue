<script setup lang="ts">
/**
 * Spinner — a ring that says work is in flight: a save, a refresh, a region being recomputed.
 * It is honest for a second or two; for a page or section that is loading its data for the
 * first time, use `EcoSkeleton` instead (shaped like the content, so nothing jumps).
 *
 * Alone it is a `role="status"` region named by `label` (visually hidden), with an optional
 * visible `caption` under the ring that says what is happening ("Recalculating totals…").
 * With a default slot it wraps content: the content stays in place, dimmed under a mask with
 * the ring centred, `aria-busy` and inert (no pointer, no keyboard) while `spinning`. Keep the
 * control that started the work outside the wrapper, or it loses focus when the region goes inert.
 * For a busy button use the button's own `loading`, not a spinner beside it.
 */
import { computed, useSlots } from "vue";

defineOptions({ name: "EcoSpinner" });

const props = withDefaults(
	defineProps<{
		/** Ring size: `sm` (16px, inline with text), `md` (24px), `lg` (36px, a whole panel). */
		size?: "sm" | "md" | "lg";
		/**
		 * Accessible name, rendered in a visually hidden `sr` span inside the `role="status"` element.
		 * Pass `""` only when the spinner sits inside a control that is already marked busy
		 * (`aria-busy`): it then renders decoratively (`aria-hidden`, no status role).
		 */
		label?: string;
		/** Visible line under the ring that says what is happening. */
		caption?: string;
		/** Show the ring (and, when wrapping content, the mask). Default true. */
		spinning?: boolean;
	}>(),
	{ size: "md", label: "Loading", spinning: true },
);

const slots = useSlots();

const wraps = computed(() => !!slots.default);
const decorative = computed(() => props.label === "" && !props.caption);
const classes = computed(() => ["spinner", `spinner--${props.size}`]);
</script>

<template>
	<div v-if="wraps" class="spinwrap" :class="{ 'is-spinning': spinning }">
		<div class="spinwrap__c" :aria-busy="spinning ? 'true' : undefined" :inert="spinning || undefined">
			<slot />
		</div>
		<div v-if="spinning" class="spinwrap__mask">
			<span :class="classes" role="status">
				<span class="spinner__ring" aria-hidden="true"></span>
				<span v-if="label" class="sr">{{ label }}</span>
				<span v-if="caption" class="spinner__cap">{{ caption }}</span>
			</span>
		</div>
	</div>
	<span v-else-if="spinning && decorative" :class="classes" aria-hidden="true">
		<span class="spinner__ring"></span>
	</span>
	<span v-else-if="spinning" :class="classes" role="status">
		<span class="spinner__ring" aria-hidden="true"></span>
		<span v-if="label" class="sr">{{ label }}</span>
		<span v-if="caption" class="spinner__cap">{{ caption }}</span>
	</span>
</template>
