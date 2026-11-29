<script setup lang="ts" generic="V extends string | number">
/**
 * CycleSelect — the header control that says which cycle, year or term the whole screen shows.
 * The key sits inside the button in small caps ("Cycle 2027–28"), so it reads as a statement
 * about the page, not a filter. It opens a `Menu` widened by `cycmenu`. Put it first in `pacts`.
 */
import { computed, nextTick, ref } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import { usePopover } from "./usePopover";
import type { EcoOption } from "../../types";

defineOptions({ name: "EcoCycleSelect" });

const props = defineProps<{
	options: EcoOption<V>[];
	/** The scope's key, e.g. "Cycle", "Term", "Year". */
	label: string;
	disabled?: boolean;
}>();

const model = defineModel<V | null>({ default: null });
const open = defineModel<boolean>("open", { default: false });

const menuId = useEcoId("cyc");
const root = ref<HTMLElement | null>(null);
const trigger = ref<HTMLButtonElement | null>(null);
const menu = ref<HTMLElement | null>(null);
const { close } = usePopover(open, root, trigger);

const selected = computed(() => props.options.find((o) => o.value === model.value));

function items() {
	return Array.from(menu.value?.querySelectorAll<HTMLButtonElement>(".menu__opt:not(:disabled)") ?? []);
}

function show(focusLast = false) {
	if (props.disabled) return;
	open.value = true;
	nextTick(() => {
		const all = items();
		const i = props.options.filter((o) => !o.disabled).findIndex((o) => o.value === model.value);
		(i >= 0 ? all[i] : focusLast ? all[all.length - 1] : all[0])?.focus();
	});
}

function choose(o: EcoOption<V>) {
	model.value = o.value;
	close();
}

function onTriggerKey(e: KeyboardEvent) {
	if (e.key === "ArrowDown" || e.key === "ArrowUp") {
		e.preventDefault();
		show(e.key === "ArrowUp");
	}
}

function onMenuKey(e: KeyboardEvent) {
	const all = items();
	const i = all.indexOf(document.activeElement as HTMLButtonElement);
	const n = all.length;
	if (e.key === "ArrowDown" || e.key === "ArrowUp") {
		e.preventDefault();
		all[(i + (e.key === "ArrowDown" ? 1 : -1) + n) % n]?.focus();
	} else if (e.key === "Home" || e.key === "End") {
		e.preventDefault();
		(e.key === "Home" ? all[0] : all[n - 1])?.focus();
	} else if (e.key === "Escape") {
		e.preventDefault();
		close();
	} else if (e.key === "Tab") {
		close(false);
	}
}
</script>

<template>
	<div ref="root" class="cycsel">
		<button
			ref="trigger"
			class="cycbtn"
			type="button"
			aria-haspopup="menu"
			:aria-expanded="open ? 'true' : 'false'"
			:aria-controls="menuId"
			:disabled="disabled"
			@click="open ? close() : show()"
			@keydown="onTriggerKey"
		>
			<span class="cycbtn__k">{{ label }}</span><span>{{ selected?.label }}</span
			><svg class="cycbtn__c" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
		</button>
		<div
			:id="menuId"
			ref="menu"
			class="menu cycmenu"
			:data-open="open ? '' : undefined"
			role="menu"
			:aria-label="label"
			style="position: absolute; top: 46px; left: 0"
			@keydown="onMenuKey"
		>
			<button
				v-for="o in options"
				:key="String(o.value)"
				class="menu__opt"
				type="button"
				role="menuitemradio"
				:aria-checked="o.value === model ? 'true' : 'false'"
				:disabled="o.disabled"
				tabindex="-1"
				@click="choose(o)"
			>
				<span class="menu__n">{{ o.label }}</span>
				<i v-if="o.value === model" class="ri-check-line" aria-hidden="true"></i>
			</button>
		</div>
	</div>
</template>
