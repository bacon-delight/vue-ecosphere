<script setup lang="ts">
/**
 * Notice — an inline plan or limit notice: an icon, a bold fact then what it means, and at most
 * one action link. The row aligns to the top so the icon sits with the first line; the action
 * centres itself. Vertical spacing is the parent's job (no outer margin). `tone` colours the
 * stripe, icon and action: `warning` (the default) for limits, `info` for neutral news,
 * `success` for something done, `danger` for something that failed or cannot be undone. Let the
 * words carry the meaning too; never rely on the colour alone. `dismissible` adds a × that only
 * emits `dismiss`: the parent removes the notice (`v-if`) and remembers that it did.
 */
import { computed } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
import type { IconName } from "../../types";
import type { EcoNoticeTone } from "./types";

defineOptions({ name: "EcoNotice" });

const props = withDefaults(
	defineProps<{
		/** The fact, set in bold ("You have used all 20 requests on your plan today."). */
		title?: string;
		/** What it means; the default slot overrides it. */
		text?: string;
		/** Status colour of the stripe, icon and action link. `warning` is the original look. */
		tone?: EcoNoticeTone;
		/** Leading icon; defaults to the tone's (`information-line`, `checkbox-circle-line`, `close-circle-line`). */
		icon?: IconName;
		/** Action link label (emits `action`); or use the `action` slot. */
		action?: string;
		/** Adds a small × button that emits `dismiss`; the parent removes the notice. */
		dismissible?: boolean;
		/** Accessible name of the × button. */
		dismissLabel?: string;
	}>(),
	{ tone: "warning", dismissible: false, dismissLabel: "Dismiss" },
);

const emit = defineEmits<{ action: []; dismiss: [] }>();

/** Default glyph per tone; `warning` keeps the original `information-line`. */
const ICONS: Record<EcoNoticeTone, IconName> = {
	warning: "information-line",
	info: "information-line",
	success: "checkbox-circle-line",
	danger: "close-circle-line",
};

const iconName = computed(() => props.icon ?? ICONS[props.tone] ?? ICONS.warning);
</script>

<template>
	<div class="notice" :class="{ [`notice--${tone}`]: tone !== 'warning' }" role="status">
		<EcoIcon :name="iconName" class="notice__i" />
		<p class="notice__b">
			<b v-if="title">{{ title }}</b>{{ title && (text || $slots.default) ? " " : "" }}<slot>{{ text }}</slot>
		</p>
		<span v-if="action || $slots.action" class="notice__a">
			<slot name="action">
				<button class="link link--ul" type="button" @click="emit('action')">{{ action }}</button>
			</slot>
		</span>
		<button
			v-if="dismissible"
			class="iconbtn iconbtn--sm notice__x"
			type="button"
			:aria-label="dismissLabel"
			@click="emit('dismiss')"
		>
			<i class="ri-close-line" aria-hidden="true"></i>
		</button>
	</div>
</template>
