<script setup lang="ts">
/**
 * Notice — an inline plan or limit notice: an icon, a bold fact then what it means, and at most
 * one action link. The row aligns to the top so the icon sits with the first line; the action
 * centres itself. Vertical spacing is the parent's job (no outer margin).
 */
import EcoIcon from "../general/EcoIcon.vue";
import type { IconName } from "../../types";

defineOptions({ name: "EcoNotice" });

withDefaults(
	defineProps<{
		/** The fact, set in bold ("You have used all 20 requests on your plan today."). */
		title?: string;
		/** What it means; the default slot overrides it. */
		text?: string;
		icon?: IconName;
		/** Action link label (emits `action`); or use the `action` slot. */
		action?: string;
	}>(),
	{ icon: "information-line" },
);

const emit = defineEmits<{ action: [] }>();
</script>

<template>
	<div class="notice" role="status">
		<EcoIcon :name="icon" class="notice__i" />
		<p class="notice__b">
			<b v-if="title">{{ title }}</b>{{ title && (text || $slots.default) ? " " : "" }}<slot>{{ text }}</slot>
		</p>
		<span v-if="action || $slots.action" class="notice__a">
			<slot name="action">
				<button class="link link--ul" type="button" @click="emit('action')">{{ action }}</button>
			</slot>
		</span>
	</div>
</template>
