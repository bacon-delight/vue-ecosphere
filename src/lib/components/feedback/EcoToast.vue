<script setup lang="ts">
/**
 * Toast — a title you can read in half a second, plus an optional line that says what it means.
 * The type carries the status through the left rule and a fixed icon; the surface stays white.
 * Title is a fact ("Rotation failed"); the description says what did not happen and what to do.
 * One action at most — a toast that needs two decisions needs to be a Dialog.
 * Usually rendered by `EcoToaster` from `useToast()`; usable on its own too.
 */
import { computed, onMounted, ref } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
import type { IconName } from "../../types";
import { nextFrame } from "./overlay";
import type { EcoToastTone } from "./types";

defineOptions({ name: "EcoToast" });

const props = withDefaults(
	defineProps<{
		title: string;
		description?: string;
		/** `accent` (no modifier) is the default rule for progress. */
		tone?: EcoToastTone;
		/** Override the tone's fixed icon (normally leave it). */
		icon?: IconName;
		/** Action link label. */
		action?: string;
		dismissible?: boolean;
		/** Set while the toast plays its exit transition (drops `is-in`). */
		leaving?: boolean;
		dismissLabel?: string;
		/**
		 * Announce itself as a `role="status"` live region. `EcoToaster` turns this off: its list is
		 * the live region, because one inserted together with its text is often not read out.
		 */
		live?: boolean;
	}>(),
	{ tone: "accent", dismissible: true, leaving: false, dismissLabel: "Dismiss", live: true },
);

const emit = defineEmits<{ dismiss: []; action: [] }>();

/** The brand book's fixed pairings. */
const ICONS: Record<EcoToastTone, IconName> = {
	success: "checkbox-circle-line",
	warning: "error-warning-line",
	danger: "close-circle-line",
	info: "information-line",
	accent: "loop-right-line",
};

const entered = ref(false);
onMounted(() => nextFrame(() => (entered.value = true)));

const classes = computed(() => [
	"toast",
	{ "is-in": entered.value && !props.leaving, [`toast--${props.tone}`]: props.tone !== "accent" },
]);
const iconName = computed(() => props.icon ?? ICONS[props.tone]);
</script>

<template>
	<div :class="classes" :role="live ? 'status' : undefined">
		<EcoIcon :name="iconName" class="toast__ico" />
		<div class="toast__b">
			<p class="toast__t">{{ title }}</p>
			<p v-if="description || $slots.default" class="toast__d"><slot>{{ description }}</slot></p>
			<div v-if="action || $slots.action" class="toast__act">
				<slot name="action">
					<button class="link link--ul" type="button" @click="emit('action')">{{ action }}</button>
				</slot>
			</div>
		</div>
		<button v-if="dismissible" class="iconbtn iconbtn--sm toast__x" type="button" :aria-label="dismissLabel" @click="emit('dismiss')">
			<i class="ri-close-line" aria-hidden="true"></i>
		</button>
	</div>
</template>
