<script setup lang="ts">
/**
 * Link — an inline text link: plain, underlined (`link--ul`), or with a trailing arrow that
 * nudges on hover. Renders an `<a>` with `href`, otherwise a `<button>` for an in-page action
 * ("Mark all as read").
 */
import { computed } from "vue";
import EcoIcon from "../general/EcoIcon.vue";

defineOptions({ name: "EcoLink" });

const props = withDefaults(
	defineProps<{
		/** Navigate to this URL (renders an anchor). Without it the link is a button. */
		href?: string;
		/** Text label; the default slot overrides it. */
		label?: string;
		/** Underlined (`link--ul`). */
		underline?: boolean;
		/** Trailing arrow (`arr ri-arrow-right-line`). */
		arrow?: boolean;
		type?: "button" | "submit" | "reset";
		disabled?: boolean;
	}>(),
	{ type: "button" },
);

const classes = computed(() => ["link", { "link--ul": props.underline }]);
</script>

<template>
	<a v-if="href" :class="classes" :href="disabled ? undefined : href" :aria-disabled="disabled ? 'true' : undefined">
		<slot>{{ label }}</slot>
		<EcoIcon v-if="arrow" name="arrow-right-line" class="arr" />
	</a>
	<button v-else :class="classes" :type="type" :disabled="disabled">
		<slot>{{ label }}</slot>
		<EcoIcon v-if="arrow" name="arrow-right-line" class="arr" />
	</button>
</template>
