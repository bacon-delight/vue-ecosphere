<script setup lang="ts">
/**
 * Button — one `primary` (or `danger`) per region; everything else secondary,
 * tertiary or an icon button. `onfill` / `ghostfill` sit on the hero wash only.
 * Name the consequence on a destructive button: "Delete request", never "OK".
 */
import { computed } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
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
		/** Render as a link. */
		href?: string;
	}>(),
	{ variant: "secondary", size: "md", type: "button" },
);

const classes = computed(() => [
	"btn",
	`btn--${props.variant}`,
	{ "btn--sm": props.size === "sm", "btn--wide": props.wide },
]);
</script>

<template>
	<a v-if="href && !disabled" :class="classes" :href="href">
		<EcoIcon v-if="icon" :name="icon" />
		<slot>{{ label }}</slot>
		<EcoIcon v-if="iconEnd" :name="iconEnd" class="arr" />
	</a>
	<button v-else :class="classes" :type="type" :disabled="disabled">
		<EcoIcon v-if="icon" :name="icon" />
		<slot>{{ label }}</slot>
		<EcoIcon v-if="iconEnd" :name="iconEnd" class="arr" />
	</button>
</template>
