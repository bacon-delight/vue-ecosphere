<script setup lang="ts">
/**
 * NavItem — one sidebar destination: an icon, its label, an optional count. The active item
 * takes a 2px accent bar, never a filled pill. `data-label` becomes the hover tooltip when
 * the sidebar is collapsed to the rail. Pass `to` to route through vue-router's RouterLink
 * when the app has it installed, or `href` for a plain link.
 */
import { computed, getCurrentInstance, resolveComponent, type Component } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
import type { IconName } from "../../types";
import type { NavTarget } from "./types";

defineOptions({ name: "EcoNavItem" });

const props = defineProps<{
	/** RemixIcon name without `ri-`. */
	icon?: IconName;
	/** Label; the default slot overrides it. Also the rail tooltip. */
	label: string;
	href?: string;
	/** A router destination; rendered through RouterLink when vue-router is installed. */
	to?: NavTarget;
	/** Marks the current page (`is-active`, `aria-current="page"`). With `to`, the router's match also counts. */
	active?: boolean;
	/** With `to`: only an exact route match counts as active. */
	exact?: boolean;
	/** Count after the label (`nav-item__n`). */
	count?: number | string;
}>();

const emit = defineEmits<{ click: [event: MouseEvent] }>();

// Resolve RouterLink only when the app registered it, so the package never needs vue-router.
const instance = getCurrentInstance();
const routerLink = computed<Component | null>(() => {
	if (!props.to) return null;
	const registered = instance?.appContext.components.RouterLink;
	return registered ? (resolveComponent("RouterLink") as Component) : null;
});

function onClick(e: MouseEvent, navigate?: (e?: MouseEvent) => unknown) {
	emit("click", e);
	if (navigate) navigate(e);
	else if (!props.href && !props.to) e.preventDefault();
}

/** Fallback href when RouterLink is not available but `to` is a path. */
const plainHref = computed(() => props.href ?? (typeof props.to === "string" ? props.to : "#"));
</script>

<template>
	<component :is="routerLink" v-if="routerLink" v-slot="{ href: rHref, navigate, isActive, isExactActive }" :to="to" custom>
		<a
			class="nav-item"
			:class="{ 'is-active': active || (exact ? isExactActive : isActive) }"
			:href="rHref"
			:data-label="label"
			:aria-current="active || (exact ? isExactActive : isActive) ? 'page' : undefined"
			@click="onClick($event, navigate)"
		>
			<EcoIcon v-if="icon" :name="icon" />
			<span class="nav-item__label"><slot>{{ label }}</slot></span>
			<span v-if="count != null && count !== ''" class="nav-item__n">{{ count }}</span>
		</a>
	</component>
	<a
		v-else
		class="nav-item"
		:class="{ 'is-active': active }"
		:href="plainHref"
		:data-label="label"
		:aria-current="active ? 'page' : undefined"
		@click="onClick($event)"
	>
		<EcoIcon v-if="icon" :name="icon" />
		<span class="nav-item__label"><slot>{{ label }}</slot></span>
		<span v-if="count != null && count !== ''" class="nav-item__n">{{ count }}</span>
	</a>
</template>
