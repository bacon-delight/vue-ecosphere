<script setup lang="ts">
/**
 * Link — an inline text link: plain, underlined (`link--ul`), or with a trailing arrow that
 * nudges on hover. Renders an `<a>` with `href`, otherwise a `<button>` for an in-page action
 * ("Mark all as read"). Pass `to` to navigate through vue-router's RouterLink when the app has it
 * installed.
 */
import { computed, getCurrentInstance, resolveComponent, type Component } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
import type { NavTarget } from "../layout/types";

defineOptions({ name: "EcoLink" });

const props = withDefaults(
	defineProps<{
		/** Navigate to this URL (renders an anchor). Without it the link is a button. */
		href?: string;
		/**
		 * A router destination: renders through RouterLink (an anchor with the resolved href that
		 * navigates client-side, `aria-current="page"` on the current page) when vue-router is
		 * installed; a string falls back to a plain link.
		 */
		to?: NavTarget;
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

// Resolve RouterLink only when the app registered it, so the package never needs vue-router.
const instance = getCurrentInstance();
const routerLink = computed<Component | null>(() => {
	if (props.to == null || props.disabled) return null;
	return instance?.appContext.components.RouterLink ? (resolveComponent("RouterLink") as Component) : null;
});

/** Plain href: `href`, or a string `to` when RouterLink is not available. */
const plainHref = computed(() => props.href ?? (typeof props.to === "string" ? props.to : undefined));
</script>

<template>
	<component :is="routerLink" v-if="routerLink" v-slot="{ href: rHref, navigate, isExactActive }" :to="to" custom>
		<a :class="classes" :href="rHref" :aria-current="isExactActive ? 'page' : undefined" @click="navigate">
			<slot>{{ label }}</slot>
			<EcoIcon v-if="arrow" name="arrow-right-line" class="arr" />
		</a>
	</component>
	<a v-else-if="plainHref" :class="classes" :href="disabled ? undefined : plainHref" :aria-disabled="disabled ? 'true' : undefined">
		<slot>{{ label }}</slot>
		<EcoIcon v-if="arrow" name="arrow-right-line" class="arr" />
	</a>
	<button v-else :class="classes" :type="type" :disabled="disabled">
		<slot>{{ label }}</slot>
		<EcoIcon v-if="arrow" name="arrow-right-line" class="arr" />
	</button>
</template>
