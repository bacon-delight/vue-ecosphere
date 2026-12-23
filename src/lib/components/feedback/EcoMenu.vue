<script setup lang="ts">
/**
 * Menu — a popup list anchored to the control that opened it: actions, a checklist,
 * a single choice with a tick, or a long checklist that scrolls under a fixed footer.
 * Actions close the menu; checklist entries toggle without closing. A menu is never the
 * only way to reach something the page needs often.
 */
import { computed, h, nextTick, ref, type VNode } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
import { useEcoId } from "../../composables/useEcoId";
import { focusables, moveFocus, useOutsideClick, useOpeningPress, useViewportFit } from "./overlay";
import type { EcoMenuItem } from "./types";

defineOptions({ name: "EcoMenu" });

const props = withDefaults(
	defineProps<{
		/** Entries; or use the default slot for hand-written `menu__opt` buttons. */
		items?: EcoMenuItem[];
		/** Align to the trigger's right edge (`menu--right`). */
		align?: "left" | "right";
		/** 320px wide (`menu--wide`). */
		wide?: boolean;
		/** Long checklist that scrolls under a fixed `menu__foot` (`menu--scroll`). */
		scroll?: boolean;
		/** Uppercase caption at the top (`menu__head`). */
		head?: string;
		/** Accessible name when the trigger does not label the menu. */
		label?: string;
	}>(),
	{ items: () => [], align: "left", wide: false, scroll: false },
);

const open = defineModel<boolean>("open", { default: false });
/** Values of the checked `checkbox` entries. */
const checked = defineModel<(string | number)[]>("checked", { default: () => [] });
/** Value of the chosen `radio` entry. */
const selected = defineModel<string | number | undefined>("selected");

const emit = defineEmits<{ select: [item: EcoMenuItem] }>();

const root = ref<HTMLElement | null>(null);
const menu = ref<HTMLElement | null>(null);
const menuId = useEcoId("menu");
const triggerId = useEcoId("menu-trigger");

const valueOf = (it: EcoMenuItem) => it.value ?? it.label ?? "";
const isOn = (it: EcoMenuItem) =>
	it.type === "checkbox" ? checked.value.includes(valueOf(it)) : it.type === "radio" ? selected.value === valueOf(it) : false;

/** A single-choice menu (radio entries with a tick) is the artifact's `rangemenu`: ticks sit at the right edge. */
const isRange = computed(() => props.items.some((it) => it.type === "radio"));

const classes = computed(() => [
	"menu",
	{
		rangemenu: isRange.value,
		"menu--right": props.align === "right",
		"menu--wide": props.wide,
		"menu--scroll": props.scroll,
		"is-open": open.value,
	},
]);

function options(): HTMLElement[] {
	return menu.value ? focusables(menu.value).filter((el) => el.classList.contains("menu__opt")) : [];
}

/** What the arrow keys, Home and End visit: the entries, then the enabled controls in the foot. */
function stops(): HTMLElement[] {
	return menu.value ? focusables(menu.value).filter((el) => el.classList.contains("menu__opt") || el.closest(".menu__foot")) : [];
}

function triggerEl(): HTMLElement | null {
	return root.value?.querySelector<HTMLElement>(`[aria-controls="${menuId}"]`) ?? null;
}

function show(focus: "first" | "last" | "none" = "first") {
	open.value = true;
	if (focus === "none") return;
	nextTick(() => {
		const entries = options();
		const items = entries.length ? entries : stops();
		const target = focus === "last" ? items[items.length - 1] : items[0];
		if (target) target.focus();
		// Safari does not focus a button on click, and Escape needs somewhere to come from.
		else if (!menu.value?.contains(document.activeElement)) triggerEl()?.focus();
	});
}

function close(restore = true) {
	if (!open.value) return;
	open.value = false;
	if (restore) triggerEl()?.focus();
}

function toggle() {
	if (open.value) close();
	else show();
}

function choose(it: EcoMenuItem) {
	if (it.disabled) return;
	if (it.type === "checkbox") {
		const v = valueOf(it);
		checked.value = checked.value.includes(v) ? checked.value.filter((x) => x !== v) : [...checked.value, v];
		emit("select", it);
		return;
	}
	if (it.type === "radio") selected.value = valueOf(it);
	emit("select", it);
	close();
}

function onMenuKeydown(e: KeyboardEvent) {
	if (e.key === "Escape") {
		e.preventDefault();
		e.stopPropagation();
		close();
		return;
	}
	if (e.key === "Tab") {
		close(false);
		return;
	}
	const target = e.target as HTMLElement;
	if (target.tagName === "INPUT" && (e.key === "Home" || e.key === "End")) return;
	if (moveFocus(stops(), e.key)) e.preventDefault();
}

function onTriggerKeydown(e: KeyboardEvent) {
	if (e.key === "ArrowDown") {
		e.preventDefault();
		show("first");
	} else if (e.key === "ArrowUp") {
		e.preventDefault();
		show("last");
	} else if (e.key === "Escape" && open.value) {
		// Only while open: closed, a drawer or dialog around the menu gets its Escape.
		e.preventDefault();
		e.stopPropagation();
		close();
	}
}

/** An entry's label; with a `hint`, the label over a muted second line. `plain` is the one-line markup. */
function labelOf(it: EcoMenuItem, plain: VNode | string | undefined) {
	if (!it.hint) return plain;
	return h("span", { class: "menu__two" }, [h("span", { class: "lbl" }, it.label), h("span", { class: "menu__hint" }, it.hint)]);
}

/** The `items` prop rendered as the artifact's entries (a render function so it can sit in `menu__scroll` or not). */
function Entries(): VNode[] {
	return props.items.map((it, i) => {
		if (it.type === "separator") return h("div", { key: i, class: "menu__sep", role: "separator" });
		if (it.type === "head") return h("p", { key: i, class: "menu__head" }, it.label);
		const base = { key: i, type: "button", disabled: it.disabled, tabindex: -1, onClick: () => choose(it) };
		if (it.type === "checkbox") {
			const on = isOn(it);
			return h("button", { ...base, class: ["menu__opt", { on }], role: "menuitemcheckbox", "aria-checked": on ? "true" : "false" }, [
				h("span", { class: "check", "aria-hidden": "true" }, [h("i", { class: "ri-check-line" })]),
				labelOf(it, h("span", { class: "lbl" }, it.label)),
			]);
		}
		if (it.type === "radio") {
			const on = isOn(it);
			return h("button", { ...base, class: ["menu__opt", { on }], role: "menuitemradio", "aria-checked": on ? "true" : "false" }, [
				labelOf(it, it.label),
				h("i", { class: "tick ri-check-line", "aria-hidden": "true" }),
			]);
		}
		return h("button", { ...base, class: ["menu__opt", { "menu__opt--danger": it.danger }], role: "menuitem" }, [
			it.icon ? h(EcoIcon, { name: it.icon }) : null,
			labelOf(it, h("span", { class: "lbl" }, it.label)),
		]);
	});
}

useOutsideClick(open, root, () => close(false));
useViewportFit(open, root);
useOpeningPress(open, root);

const triggerAttrs = computed(() => ({
	id: triggerId,
	"aria-haspopup": "menu" as const,
	"aria-expanded": (open.value ? "true" : "false") as "true" | "false",
	"aria-controls": menuId,
	onClick: toggle,
	onKeydown: onTriggerKeydown,
}));

defineExpose({ show, close, toggle });
</script>

<template>
	<div ref="root" style="position: relative; display: inline-block">
		<slot name="trigger" :attrs="triggerAttrs" :open="open" :toggle="toggle" />
		<div
			:id="menuId"
			ref="menu"
			:class="classes"
			role="menu"
			:aria-label="label"
			:aria-labelledby="label || !$slots.trigger ? undefined : triggerId"
			@keydown="onMenuKeydown"
		>
			<slot name="head">
				<p v-if="head" class="menu__head">{{ head }}</p>
			</slot>
			<div v-if="scroll" class="menu__scroll">
				<Entries />
				<slot :close="close" />
			</div>
			<template v-else>
				<Entries />
				<slot :close="close" />
			</template>
			<div v-if="$slots.foot" class="menu__foot" :class="{ 'menu__foot--split': !scroll }">
				<slot name="foot" :close="close" />
			</div>
		</div>
	</div>
</template>
