<script setup lang="ts">
/**
 * FadeIn — a column of blocks that appear one after another, once, when first shown. Each direct
 * child is a block; what is added after the first couple of seconds appears at once, and nothing
 * moves under reduced motion.
 */
import { useFirstShow } from "../../composables/useFirstShow";

defineOptions({ name: "EcoFadeIn" });

const props = withDefaults(
	defineProps<{
		/** Fade the blocks in. Read once, when the component mounts. */
		on?: boolean;
	}>(),
	{ on: true },
);

const fading = useFirstShow(() => props.on);
</script>

<template>
	<div class="fadein" :class="{ 'is-fading': fading }"><slot /></div>
</template>
