<script setup lang="ts">
/**
 * Tooltip — a short label for a control that has no visible text: what the icon does, or the
 * shortcut. Wrap exactly one focusable element; it gets `aria-describedby` pointing at the
 * bubble. Never put the control's only name in a tooltip (an icon button still needs its
 * `aria-label`), never put anything to click inside one, and do not also set the trigger's own
 * `tip`. Opens on hover after the same 400ms delay as `[data-tip]`, at once on keyboard focus;
 * closes on mouseleave, blur and Escape (which it consumes, so a surrounding dialog stays open).
 * The bubble is positioned against the inline wrapper, not teleported: pick a `placement` that
 * stays clear of clipping containers. Like `[data-tip]`, the bubble is not shown on touch
 * screens or below 1024px; the description still reaches assistive tech there.
 */
import { computed, onBeforeUnmount, onMounted, onUpdated, ref, useSlots, watch } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import type { EcoTooltipPlacement } from "./types";

defineOptions({ name: "EcoTooltip" });

const props = withDefaults(
	defineProps<{
		/** The tooltip text: a few words, no full stop ("Copy link"). The `content` slot overrides it. */
		text?: string;
		/** Side of the trigger the bubble opens on; `start` / `end` follow the writing direction. */
		placement?: EcoTooltipPlacement;
		/** Renders no bubble and removes the trigger's `aria-describedby`. */
		disabled?: boolean;
	}>(),
	{ placement: "top", disabled: false },
);

/** Hover delay, matching the `[data-tip]` transition-delay. */
const HOVER_DELAY = 400;

const slots = useSlots();
const root = ref<HTMLElement | null>(null);
const bubble = ref<HTMLElement | null>(null);
const tipId = useEcoId("tip");

const hovered = ref(false);
const focused = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
let trigger: Element | null = null;

const active = computed(() => !props.disabled && !!(props.text || slots.content));
const open = computed(() => active.value && (hovered.value || focused.value));

function clearTimer() {
	if (timer !== undefined) clearTimeout(timer);
	timer = undefined;
}

function expanded() {
	return trigger?.getAttribute("aria-expanded") === "true";
}

function onEnter() {
	clearTimer();
	if (hovered.value || expanded()) return;
	timer = setTimeout(() => {
		timer = undefined;
		hovered.value = true;
	}, HOVER_DELAY);
}

function onLeave() {
	clearTimer();
	hovered.value = false;
}

/** Pressing the trigger hides the tip, as `[data-tip]:active` does. */
function onDown() {
	clearTimer();
	hovered.value = false;
	focused.value = false;
}

function keyboardFocus(el: Element) {
	try {
		return el.matches(":focus-visible");
	} catch {
		return true;
	}
}

function onFocusIn(e: FocusEvent) {
	if (e.target instanceof Element && keyboardFocus(e.target) && !expanded()) focused.value = true;
}

function onFocusOut(e: FocusEvent) {
	const next = e.relatedTarget;
	if (next instanceof Node && root.value?.contains(next)) return;
	focused.value = false;
}

function onKey(e: KeyboardEvent) {
	if (e.key !== "Escape" || !open.value) return;
	e.stopPropagation();
	clearTimer();
	hovered.value = false;
	focused.value = false;
}

watch(open, (v) => {
	if (typeof document === "undefined") return;
	if (v) document.addEventListener("keydown", onKey, true);
	else document.removeEventListener("keydown", onKey, true);
});

/** Add (or remove) the bubble's id in the trigger's `aria-describedby`, keeping any ids already there. */
function setDescribedBy(el: Element, on: boolean) {
	const ids = (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
	const has = ids.includes(tipId);
	if (on === has) return;
	const next = on ? [...ids, tipId] : ids.filter((id) => id !== tipId);
	if (next.length) el.setAttribute("aria-describedby", next.join(" "));
	else el.removeAttribute("aria-describedby");
}

function sync() {
	const first = root.value?.firstElementChild ?? null;
	const el = first && first !== bubble.value ? first : null;
	if (trigger && trigger !== el) setDescribedBy(trigger, false);
	trigger = el;
	if (el) setDescribedBy(el, active.value);
}

onMounted(sync);
onUpdated(sync);
watch(active, sync, { flush: "post" });

onBeforeUnmount(() => {
	clearTimer();
	if (typeof document !== "undefined") document.removeEventListener("keydown", onKey, true);
});
</script>

<template>
	<span
		ref="root"
		class="tip"
		:class="{ 'is-open': open }"
		@mouseenter="onEnter"
		@mouseleave="onLeave"
		@pointerdown="onDown"
		@focusin="onFocusIn"
		@focusout="onFocusOut"
	>
		<slot />
		<span v-if="active" :id="tipId" ref="bubble" class="tip__b" :class="`tip__b--${placement}`" role="tooltip">
			<slot name="content">{{ text }}</slot>
		</span>
	</span>
</template>
