<script setup lang="ts">
/**
 * Tabs — a row of views of one thing, the active one underlined in `--accent`: page tabs across
 * the top of a screen (`size="page"`), or section tabs inside a card or drawer. When every tab has
 * an `href` or a `to` the row renders as links (`nav.tabs`, `aria-current`), for views worth a URL;
 * otherwise it is a `tablist` that switches content in place with arrow keys. A `to` tab goes
 * through vue-router's RouterLink when the app has it, and is current while its route is active.
 * A count goes in `tab__n`; one that asks for attention (`notify`) is `badge--notification`.
 */
import { computed, getCurrentInstance, ref, resolveComponent, useSlots, type Component } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
import { useEcoId } from "../../composables/useEcoId";
import type { NavTarget } from "../layout/types";
import type { EcoTabItem } from "./types";

defineOptions({ name: "EcoTabs", inheritAttrs: false });

const props = withDefaults(
	defineProps<{
		items: EcoTabItem[];
		/** `page` for the screen's main views (`tabs--page`); `section` shares the width equally. */
		size?: "page" | "section";
		/** Accessible name of the row, e.g. "Views". */
		label?: string;
	}>(),
	{ size: "section" },
);

/** Key of the active tab. */
const active = defineModel<string>();
const emit = defineEmits<{ change: [key: string] }>();
const slots = useSlots();

const base = useEcoId("tabs");
const tabEls = ref<HTMLElement[]>([]);

// Resolve RouterLink only when the app registered it, so the package never needs vue-router.
const instance = getCurrentInstance();
const routerLink = computed<Component | null>(() =>
	instance?.appContext.components.RouterLink ? (resolveComponent("RouterLink") as Component) : null,
);
/** The tab navigates through the router (and takes its current state from the route). */
const routed = (t: EcoTabItem) => t.to != null && !!routerLink.value;
/** Plain href: `href`, or a string `to` when RouterLink is not available. */
const plainHref = (t: EcoTabItem) => t.href ?? (typeof t.to === "string" ? t.to : undefined);

const asLinks = computed(
	() => props.items.length > 0 && props.items.every((t) => !!t.href || t.to != null),
);
const anyRouted = computed(() => props.items.some(routed));
// Routed tabs follow the route, so there is no "first tab" fallback for them.
const current = computed(
	() => active.value ?? (anyRouted.value ? undefined : props.items.find((t) => !t.disabled)?.key),
);

type RouterLike = {
	resolve: (to: NavTarget) => { matched: RouteRecordLike[]; params: Record<string, unknown> };
	currentRoute: { value: { matched: RouteRecordLike[]; params: Record<string, unknown> } };
};
type RouteRecordLike = { aliasOf?: RouteRecordLike };
const router = computed(
	() => (routerLink.value ? (instance?.appContext.config.globalProperties.$router as RouterLike | undefined) : undefined),
);
const sameRecord = (a: RouteRecordLike, b: RouteRecordLike) => (a.aliasOf ?? a) === (b.aliasOf ?? b);
const sameParam = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * A routed tab is current while the route it points at is in the current route's matched records
 * (so a nested view below it keeps it current) with the same params. Unlike RouterLink's `isActive`,
 * an empty-path child (the "overview" tab) is not current while a sibling tab's route is.
 */
function routeActive(t: EcoTabItem) {
	const r = router.value;
	if (!r || t.to == null) return false;
	const target = r.resolve(t.to);
	const record = target.matched[target.matched.length - 1];
	const now = r.currentRoute.value;
	if (!record || !now.matched.some((m) => sameRecord(m, record))) return false;
	return Object.entries(target.params).every(([k, v]) => sameParam(now.params[k], v));
}

/** A routed tab is current while its route is active, whatever `v-model` holds. */
const isCurrent = (t: EcoTabItem) => (routed(t) ? routeActive(t) : t.key === current.value);
const tabId = (k: string) => `${base}-tab-${k}`;
const panelId = (k: string) => `${base}-panel-${k}`;

const hasPanel = computed(() => !!slots.panel || props.items.some((t) => !!slots[`panel-${t.key}`]));

function select(t: EcoTabItem) {
	if (t.disabled || t.key === current.value) return;
	active.value = t.key;
	emit("change", t.key);
}

/** RouterLink's `navigate` skips modifier and middle clicks (new tab); only a real navigation selects. */
function onRoutedClick(e: MouseEvent, navigate: (e?: MouseEvent) => unknown, t: EcoTabItem) {
	if (e.defaultPrevented) return;
	navigate(e);
	if (e.defaultPrevented) select(t);
}

function onKeydown(e: KeyboardEvent, i: number) {
	const enabled = props.items.map((t, j) => (t.disabled ? -1 : j)).filter((j) => j >= 0);
	const pos = enabled.indexOf(i);
	let next = -1;
	if (e.key === "ArrowRight") next = enabled[(pos + 1) % enabled.length];
	else if (e.key === "ArrowLeft") next = enabled[(pos - 1 + enabled.length) % enabled.length];
	else if (e.key === "Home") next = enabled[0];
	else if (e.key === "End") next = enabled[enabled.length - 1];
	if (next == null || next < 0) return;
	e.preventDefault();
	select(props.items[next]);
	tabEls.value[next]?.focus();
}
</script>

<template>
	<nav v-if="asLinks" v-bind="$attrs" class="tabs" :class="{ 'tabs--page': size === 'page' }" :aria-label="label">
		<template v-for="t in items" :key="t.key">
			<component :is="routerLink" v-if="routed(t)" v-slot="{ href: rHref, navigate }" :to="t.to" custom>
				<a
					class="tab"
					:class="{ 'is-active': isCurrent(t) }"
					:href="rHref"
					:aria-current="isCurrent(t) ? 'page' : undefined"
					@click="onRoutedClick($event, navigate, t)"
				>
					<EcoIcon v-if="t.icon" :name="t.icon" />{{ t.label }}<span v-if="t.count != null && t.notify" class="badge badge--notification">{{ t.count }}</span><span v-else-if="t.count != null" class="tab__n">{{ t.count }}</span>
				</a>
			</component>
			<a
				v-else
				class="tab"
				:class="{ 'is-active': isCurrent(t) }"
				:href="plainHref(t)"
				:aria-current="isCurrent(t) ? 'page' : undefined"
				@click="select(t)"
			>
				<EcoIcon v-if="t.icon" :name="t.icon" />{{ t.label }}<span v-if="t.count != null && t.notify" class="badge badge--notification">{{ t.count }}</span><span v-else-if="t.count != null" class="tab__n">{{ t.count }}</span>
			</a>
		</template>
	</nav>
	<div v-else v-bind="$attrs" class="tabs" :class="{ 'tabs--page': size === 'page' }" role="tablist" :aria-label="label">
		<button
			v-for="(t, i) in items"
			:id="tabId(t.key)"
			:key="t.key"
			ref="tabEls"
			class="tab"
			:class="{ 'is-active': t.key === current }"
			role="tab"
			type="button"
			:aria-selected="t.key === current ? 'true' : 'false'"
			:aria-controls="hasPanel && t.key === current ? panelId(t.key) : undefined"
			:tabindex="t.key === current ? 0 : -1"
			:disabled="t.disabled"
			@click="select(t)"
			@keydown="onKeydown($event, i)"
		>
			<EcoIcon v-if="t.icon" :name="t.icon" />{{ t.label }}<span v-if="t.count != null && t.notify" class="badge badge--notification">{{ t.count }}</span><span v-else-if="t.count != null" class="tab__n">{{ t.count }}</span>
		</button>
	</div>
	<template v-if="hasPanel">
		<template v-for="t in items" :key="t.key">
			<div
				v-if="t.key === current"
				:id="asLinks ? undefined : panelId(t.key)"
				class="tabpanel"
				:role="asLinks ? undefined : 'tabpanel'"
				:aria-labelledby="asLinks ? undefined : tabId(t.key)"
				:tabindex="asLinks ? undefined : 0"
			>
				<slot :name="`panel-${t.key}`" :item="t">
					<slot name="panel" :item="t" />
				</slot>
			</div>
		</template>
	</template>
</template>
