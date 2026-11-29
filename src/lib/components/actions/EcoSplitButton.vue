<script setup lang="ts">
/**
 * SplitButton — a primary action with a caret that opens related choices ("Send" / "Schedule
 * send"). The main half emits `click`; the caret emits `menu` and toggles `v-model:open`, which
 * drives `aria-expanded` and rotates the chevron. Pair it with an `EcoMenu` for the choices.
 */
import EcoIcon from "../general/EcoIcon.vue";
import type { IconName } from "../../types";

defineOptions({ name: "EcoSplitButton" });

withDefaults(
	defineProps<{
		/** Main action label; the default slot overrides it. */
		label?: string;
		/** Leading RemixIcon on the main action. */
		icon?: IconName;
		/** Accessible name (and tooltip) of the caret, e.g. "Schedule send". */
		menuLabel: string;
		/** `id` of the menu the caret controls (`aria-controls`). */
		menuId?: string;
		disabled?: boolean;
	}>(),
	{},
);

const open = defineModel<boolean>("open", { default: false });

const emit = defineEmits<{
	click: [event: MouseEvent];
	menu: [event: MouseEvent];
}>();

function onMenu(e: MouseEvent) {
	open.value = !open.value;
	emit("menu", e);
}
</script>

<template>
	<div class="split-btn">
		<button class="btn btn--primary btn--sm" type="button" :disabled="disabled" @click="emit('click', $event)">
			<EcoIcon v-if="icon" :name="icon" /><span><slot>{{ label }}</slot></span>
		</button>
		<button
			class="split-btn__c"
			type="button"
			data-tip-l=""
			:data-tip="menuLabel"
			:aria-label="menuLabel"
			aria-haspopup="menu"
			:aria-expanded="open ? 'true' : 'false'"
			:aria-controls="menuId"
			:disabled="disabled"
			@click="onMenu"
		>
			<EcoIcon name="arrow-down-s-line" />
		</button>
	</div>
</template>
