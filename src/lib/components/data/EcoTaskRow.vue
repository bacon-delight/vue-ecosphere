<script setup lang="ts">
/**
 * TaskRow — a row that owes you an action: media, a two-line body with a due date, then one
 * primary and two outlined icon buttons. Taller and calmer than ListRow — use it where the
 * list is a to-do, not an archive. The primary always names the action, never "OK".
 */
defineOptions({ name: "EcoTaskRow" });

withDefaults(
	defineProps<{
		title: string;
		subtitle?: string;
		description?: string;
		/** Media text in the avatar, e.g. "01" or initials. */
		media?: string;
		/** Due date, shown as "Due **Jul 24**". */
		due?: string;
		dueLabel?: string;
		/** Primary action label, e.g. "Renew now". */
		actionLabel?: string;
		snoozeLabel?: string;
		dismissLabel?: string;
		/** Show the snooze / dismiss icon buttons. */
		snooze?: boolean;
		dismiss?: boolean;
	}>(),
	{ dueLabel: "Due", snoozeLabel: "Snooze", dismissLabel: "Dismiss", snooze: true, dismiss: true },
);

const emit = defineEmits<{ action: []; snooze: []; dismiss: [] }>();
</script>

<template>
	<article class="taskrow">
		<slot name="media">
			<span v-if="media" class="avatar" aria-hidden="true">{{ media }}</span>
		</slot>
		<div class="taskrow__b">
			<div class="taskrow__top">
				<span class="taskrow__t">{{ title }}</span><span v-if="subtitle" class="taskrow__s">{{ subtitle }}</span>
			</div>
			<p v-if="description || $slots.default" class="taskrow__p"><slot>{{ description }}</slot></p>
			<p v-if="due || $slots.meta" class="taskrow__meta">
				<slot name="meta">{{ dueLabel }} <b>{{ due }}</b></slot>
			</p>
		</div>
		<div class="taskrow__act">
			<slot name="actions">
				<button v-if="actionLabel" class="btn btn--primary btn--sm" type="button" @click="emit('action')">{{ actionLabel }}</button>
				<button
					v-if="snooze"
					class="iconbtn iconbtn--out"
					type="button"
					:title="snoozeLabel"
					:aria-label="`${snoozeLabel} ${title}`"
					@click="emit('snooze')"
				>
					<i class="ri-time-line" aria-hidden="true"></i>
				</button>
				<button
					v-if="dismiss"
					class="iconbtn iconbtn--out"
					type="button"
					:title="dismissLabel"
					:aria-label="`${dismissLabel} ${title}`"
					@click="emit('dismiss')"
				>
					<i class="ri-close-line" aria-hidden="true"></i>
				</button>
			</slot>
		</div>
	</article>
</template>
