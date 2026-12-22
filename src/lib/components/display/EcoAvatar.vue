<script setup lang="ts">
/**
 * Avatar — initials (or a photo) in four sizes. Initials are word initials, not the first two
 * letters: Alex Jordan is AJ, Analytics warehouse AW. Decorative by default (`aria-hidden`)
 * because the name is usually already on screen; pass `label` when the avatar stands alone.
 */
import { computed } from "vue";
import type { AvatarSize } from "./types";

defineOptions({ name: "EcoAvatar" });

const props = withDefaults(
	defineProps<{
		/** Full name; initials are taken from its first and last words. */
		name?: string;
		size?: AvatarSize;
		/** Photo URL, shown in place of the initials. */
		src?: string;
		/** Accessible name. Omit when the name is already on screen beside it. */
		label?: string;
	}>(),
	{ size: "md" },
);

const initials = computed(() => {
	// The first letter or digit of each word, so "(North)" gives N and a lone "&" gives nothing.
	const letters = (props.name ?? "").split(/\s+/).flatMap((word) => word.match(/[\p{L}\p{N}]/u) ?? []);
	if (!letters.length) return "";
	return (letters[0] + (letters.length > 1 ? letters[letters.length - 1] : "")).toUpperCase();
});

const classes = computed(() => ["avatar", { [`avatar--${props.size}`]: props.size !== "md" }]);
</script>

<template>
	<span :class="classes" :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="label ? undefined : 'true'"
		><img v-if="src" :src="src" alt="" /><slot v-else>{{ initials }}</slot></span
	>
</template>
