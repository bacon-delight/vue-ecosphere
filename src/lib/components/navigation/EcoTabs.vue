<script setup lang="ts">
/**
 * Tabs — a row of views of one thing, the active one underlined in `--accent`: page tabs across
 * the top of a screen (`size="page"`), or section tabs inside a card or drawer. When every tab has
 * an `href` the row renders as links (`nav.tabs`, `aria-current`), for views worth a URL;
 * otherwise it is a `tablist` that switches content in place with arrow keys.
 * A count goes in `tab__n`; one that asks for attention (`notify`) is `badge--notification`.
 */
import { computed, ref, useSlots } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
import { useEcoId } from "../../composables/useEcoId";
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

const asLinks = computed(() => props.items.length > 0 && props.items.every((t) => !!t.href));
const current = computed(() => active.value ?? props.items.find((t) => !t.disabled)?.key);
const tabId = (k: string) => `${base}-tab-${k}`;
const panelId = (k: string) => `${base}-panel-${k}`;

const hasPanel = computed(() => !!slots.panel || props.items.some((t) => !!slots[`panel-${t.key}`]));

function select(t: EcoTabItem) {
	if (t.disabled || t.key === current.value) return;
	active.value = t.key;
	emit("change", t.key);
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
		<a
			v-for="t in items"
			:key="t.key"
			class="tab"
			:class="{ 'is-active': t.key === current }"
			:href="t.href"
			:aria-current="t.key === current ? 'page' : undefined"
			@click="select(t)"
		>
			<EcoIcon v-if="t.icon" :name="t.icon" />{{ t.label }}<span v-if="t.count != null && t.notify" class="badge badge--notification">{{ t.count }}</span><span v-else-if="t.count != null" class="tab__n">{{ t.count }}</span>
		</a>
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
			:aria-controls="hasPanel ? panelId(t.key) : undefined"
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
