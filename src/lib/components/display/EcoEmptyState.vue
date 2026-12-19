<script setup lang="ts">
/**
 * EmptyState — icon, display headline, one line of help, one primary. Two jobs need different
 * copy and a different button: a list empty because nothing exists yet, and a list a filter
 * emptied. One `em` in the headline carries the accent (use the `title` slot for it). The help
 * line says what will fill the space or what to change — never "No data available". Inside a
 * card body or a data table it takes the compact form (less air, a smaller well, an 18px
 * headline) so it never outranks the frame's title; in a small card one `body-sm` line is lighter.
 */
import EcoButton from "../actions/EcoButton.vue";
import EcoIcon from "../general/EcoIcon.vue";
import type { IconName } from "../../types";

defineOptions({ name: "EcoEmptyState" });

withDefaults(
	defineProps<{
		/** RemixIcon name in the round well. */
		icon?: IconName;
		/** Headline; the `title` slot overrides it (use it for the one `em`). */
		title?: string;
		/** The help line; the default slot overrides it. */
		text?: string;
		/** Primary action label. The `action` slot overrides the button. */
		actionLabel?: string;
		actionIcon?: IconName;
		/** Heading level for the headline. */
		as?: "h2" | "h3" | "h4";
	}>(),
	{ icon: "inbox-line", as: "h2" },
);

const emit = defineEmits<{ action: [event: MouseEvent] }>();
</script>

<template>
	<div class="empty">
		<span class="empty__ico" aria-hidden="true"><EcoIcon :name="icon" /></span>
		<component :is="as" class="empty__t"><slot name="title">{{ title }}</slot></component>
		<p v-if="text || $slots.default" class="empty__h"><slot>{{ text }}</slot></p>
		<div v-if="$slots.action || actionLabel" class="tries">
			<slot name="action">
				<EcoButton variant="primary" :icon="actionIcon" @click="emit('action', $event)">{{ actionLabel }}</EcoButton>
			</slot>
		</div>
	</div>
</template>
