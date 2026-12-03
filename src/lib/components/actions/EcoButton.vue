<script setup lang="ts">
/**
 * Button — one `primary` (or `danger`) per region; everything else secondary,
 * tertiary or an icon button. `onfill` / `ghostfill` sit on the hero wash only.
 * Name the consequence on a destructive button: "Delete request", never "OK".
 * While its action runs, set `loading`: the leading icon becomes a spinner, the label stays
 * (so the width barely moves), the variant keeps its colour and clicks are ignored.
 * Pass `to` to navigate through vue-router's RouterLink when the app has it installed, or `href`
 * for a plain link.
 */
import { computed, getCurrentInstance, resolveComponent, type Component } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
import EcoSpinner from "../feedback/EcoSpinner.vue";
import type { IconName } from "../../types";
import type { NavTarget } from "../layout/types";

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
		/**
		 * A router destination: renders through RouterLink (an anchor with the resolved href that
		 * navigates client-side, `aria-current="page"` on the current page) when vue-router is
		 * installed; a string falls back to a plain link.
		 */
		to?: NavTarget;
	}>(),
	{ variant: "secondary", size: "md", type: "button" },
);

const classes = computed(() => [
	"btn",
	`btn--${props.variant}`,
	{ "btn--sm": props.size === "sm", "btn--wide": props.wide, "is-loading": props.loading && !props.disabled },
]);

// Resolve RouterLink only when the app registered it, so the package never needs vue-router.
const instance = getCurrentInstance();
const routerLink = computed<Component | null>(() => {
	if (props.to == null || props.disabled || props.loading) return null;
	return instance?.appContext.components.RouterLink ? (resolveComponent("RouterLink") as Component) : null;
});

/** Plain href: `href`, or a string `to` when RouterLink is not available. */
const plainHref = computed(() => props.href ?? (typeof props.to === "string" ? props.to : undefined));

/* Runs before any listener the parent attached, so a busy button never reaches them. */
function guard(e: MouseEvent) {
	if (!props.loading) return;
	e.preventDefault();
	e.stopImmediatePropagation();
}
</script>

<template>
	<component :is="routerLink" v-if="routerLink" v-slot="{ href: rHref, navigate, isExactActive }" :to="to" custom>
		<a :class="classes" :href="rHref" :aria-current="isExactActive ? 'page' : undefined" @click="navigate">
			<EcoIcon v-if="icon" :name="icon" />
			<slot>{{ label }}</slot>
			<EcoIcon v-if="iconEnd" :name="iconEnd" class="arr" />
		</a>
	</component>
	<a v-else-if="plainHref && !disabled && !loading" :class="classes" :href="plainHref">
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
