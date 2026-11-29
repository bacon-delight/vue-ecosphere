<script setup lang="ts">
/**
 * Score — a match-score pill on the six-step scale, `sc1` (best) to `sc6`. Its figure always
 * travels with the colour, so the state survives for anyone who cannot separate the hues.
 */
import { computed } from "vue";
import type { ScoreLevel } from "./types";

defineOptions({ name: "EcoScore" });

const props = defineProps<{
	/** Step on the scale: 1 is the best match, 6 the weakest. */
	level: ScoreLevel;
	/** The figure. A number is shown as a percentage; the default slot overrides it. */
	value?: number | string;
}>();

const text = computed(() => (typeof props.value === "number" ? `${props.value}%` : props.value ?? ""));
</script>

<template>
	<span :class="['score', `sc${level}`]"><slot>{{ text }}</slot></span>
</template>
