<script setup lang="ts">
/**
 * Button — one `primary` (or `danger`) per region; everything else secondary,
 * tertiary or an icon button. `onfill` / `ghostfill` sit on the hero wash only.
 * Name the consequence on a destructive button: "Delete request", never "OK".
 * While its action runs, set `loading`: the leading icon becomes a spinner, the label stays
 * (so the width barely moves), the variant keeps its colour and clicks are ignored.
 */
import { computed } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
import EcoSpinner from "../feedback/EcoSpinner.vue";
import type { IconName } from "../../types";

defineOptions({ name: "EcoButton" });

const props = withDefaults(
	defineProps<{
		variant?: "primary" | "secondary" | "tertiary" | "danger" | "onfill" | "ghostfill";
		size?: "md" | "sm";
		/** Fill the container width. */
		wide?: boolean;
		/** Leading RemixIcon name. */
		icon?: IconName;
		/** Trailing arrow-style icon (rendered with the `arr` nudge). */
		iconEnd?: IconName;
		/** Text label; the default slot overrides it. */
		label?: string;
		type?: "button" | "submit" | "reset";
		disabled?: boolean;
		/**
		 * The action is running: a spinner replaces the leading icon, `aria-busy` and
		 * `aria-disabled` are set, and clicks (and form submits) are ignored. The button keeps its
		 * variant colour (`is-loading`) and its focus. An `href` button renders as a button meanwhile.
		 */
		loading?: boolean;
		/** Render as a link. */
		href?: string;
	}>(),
	{ variant: "secondary", size: "md", type: "button" },
);

const classes = computed(() => [
	"btn",
	`btn--${props.variant}`,
	{ "btn--sm": props.size === "sm", "btn--wide": props.wide, "is-loading": props.loading && !props.disabled },
]);

/* Runs before any listener the parent attached, so a busy button never reaches them. */
function guard(e: MouseEvent) {
	if (!props.loading) return;
	e.preventDefault();
	e.stopImmediatePropagation();
}
</script>

<template>
	<a v-if="href && !disabled && !loading" :class="classes" :href="href">
		<EcoIcon v-if="icon" :name="icon" />
		<slot>{{ label }}</slot>
		<EcoIcon v-if="iconEnd" :name="iconEnd" class="arr" />
	</a>
	<button
		v-else
		:class="classes"
		:type="type"
		:disabled="disabled"
		:aria-busy="loading ? 'true' : undefined"
		:aria-disabled="loading && !disabled ? 'true' : undefined"
		@click="guard"
	>
		<EcoSpinner v-if="loading" label="" />
		<EcoIcon v-else-if="icon" :name="icon" />
		<slot>{{ label }}</slot>
		<EcoIcon v-if="iconEnd" :name="iconEnd" class="arr" />
	</button>
</template>
