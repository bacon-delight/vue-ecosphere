<script setup lang="ts">
/**
 * ThemeSwitch — light, dark or the device's setting, all three on one line. Three layouts:
 * `icons` is a strip of three icons, `labels` puts each icon beside its name, and `inline` is a
 * row with the word "Theme" on the left and a small icon strip on the right, for a settings list
 * or an account menu. Bind it to `useEcoTheme().theme` to apply and remember the choice. Inside
 * an `EcoMenu`, pass `menu` so the arrow keys reach it.
 */
import { computed } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import type { IconName } from "../../types";
import type { EcoTheme, EcoThemeSwitchVariant } from "./types";

defineOptions({ name: "EcoThemeSwitch" });

const props = withDefaults(
	defineProps<{
		/** `icons` (three icons), `labels` (icons with their names) or `inline` (label left, icons right). */
		variant?: EcoThemeSwitchVariant;
		/** Name of the group; the visible label of the `inline` layout. */
		label?: string;
		/** Names of the three choices, for another language or wording. */
		labels?: Partial<Record<EcoTheme, string>>;
		/** Fill the container's width, the three choices sharing it equally. */
		block?: boolean;
		/** Inside an `EcoMenu`: the choices are menu entries, reached with the arrow keys. */
		menu?: boolean;
		disabled?: boolean;
	}>(),
	{ variant: "icons", label: "Theme" },
);

const model = defineModel<EcoTheme>({ default: "light" });

const labelId = useEcoId("themesw");

const ICONS: Record<EcoTheme, IconName> = { light: "sun-line", dark: "moon-line", auto: "computer-line" };
const NAMES: Record<EcoTheme, string> = { light: "Light", dark: "Dark", auto: "Match device" };

const choices = computed(() =>
	(["light", "dark", "auto"] as const).map((value) => ({
		value,
		icon: ICONS[value],
		name: props.labels?.[value] ?? NAMES[value],
	})),
);

const named = computed(() => props.variant === "labels");
const inline = computed(() => props.variant === "inline");

/** Arrow keys move along the row. A radio group selects as it moves; in a menu they only move focus. */
function onKeydown(e: KeyboardEvent) {
	const forward = e.key === "ArrowRight" || (!props.menu && e.key === "ArrowDown");
	const back = e.key === "ArrowLeft" || (!props.menu && e.key === "ArrowUp");
	if (!forward && !back) return;
	const buttons = [...(e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
	const at = buttons.indexOf(e.target as HTMLButtonElement);
	if (at === -1) return;
	e.preventDefault();
	e.stopPropagation();
	const next = buttons[(at + (forward ? 1 : -1) + buttons.length) % buttons.length];
	next.focus();
	if (!props.menu) next.click();
}
</script>

<template>
	<div class="themesw" :class="[`themesw--${variant}`, { 'themesw--block': block }]">
		<span v-if="inline" :id="labelId" class="themesw__label">{{ label }}</span>
		<div
			class="seg themesw__seg"
			:role="menu ? 'group' : 'radiogroup'"
			:aria-label="inline ? undefined : label"
			:aria-labelledby="inline ? labelId : undefined"
			@keydown="onKeydown"
		>
			<button
				v-for="c in choices"
				:key="c.value"
				:class="{ on: c.value === model, menu__opt: menu }"
				type="button"
				:role="menu ? 'menuitemradio' : 'radio'"
				:aria-checked="c.value === model ? 'true' : 'false'"
				:aria-label="named ? undefined : c.name"
				:title="named ? undefined : c.name"
				:tabindex="menu || c.value !== model ? -1 : 0"
				:disabled="disabled"
				@click="model = c.value"
			>
				<i :class="`ri-${c.icon}`" aria-hidden="true"></i>
				<span v-if="named">{{ c.name }}</span>
			</button>
		</div>
	</div>
</template>
