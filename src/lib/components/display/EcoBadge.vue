<script setup lang="ts">
/**
 * Badge — a status label with a dot (success, warning, danger, accent, neutral), or with `count`
 * a notification count (`badge--notification`): filled, no dot, tabular figures. Status colour is
 * never alone — every status badge carries its own text label. A count defaults to danger; pass
 * `tone="accent"` or `"neutral"` when it is informational rather than urgent.
 */
import { computed } from "vue";
import type { StatusTone } from "../../types";

defineOptions({ name: "EcoBadge" });

const props = defineProps<{
	/** Status tone. Status badges default to `neutral`; counts to the danger fill. */
	tone?: StatusTone;
	/** Text label; the default slot overrides it. */
	label?: string;
	/** Render a notification count instead of a status. */
	count?: number | string;
	/** Cap the count, e.g. `99` shows "99+". */
	max?: number;
}>();

const isCount = computed(() => props.count !== undefined && props.count !== null);

const shownCount = computed(() => {
	const n = Number(props.count);
	if (props.max !== undefined && Number.isFinite(n) && n > props.max) return `${props.max}+`;
	return String(props.count);
});

const statusTone = computed<StatusTone>(() => props.tone ?? "neutral");

const classes = computed(() =>
	isCount.value
		? ["badge", "badge--notification", { [`badge--${props.tone}`]: props.tone === "accent" || props.tone === "neutral" }]
		: ["badge", `badge--${statusTone.value}`],
);
</script>

<template>
	<span v-if="isCount" :class="classes">{{ shownCount }}</span>
	<span v-else :class="classes"
		><span v-if="statusTone !== 'neutral'" class="badge__dot" aria-hidden="true"></span><slot>{{ label }}</slot></span
	>
</template>
