<script setup lang="ts">
/**
 * Kpi — one headline figure on its own card (`card kpi`); lay several out in a `kpis` grid.
 * The delta is an arrow and a word ("Up 6.1%") with what it is measured against; it is
 * neutral unless the direction is a judgement (`judgement="good" | "bad"`). With nothing to
 * compare, leave the delta out and say why in the helper. `loading` keeps label and icon.
 */
import { computed } from "vue";
import type { IconName } from "../../types";

defineOptions({ name: "EcoKpi" });

const props = withDefaults(
	defineProps<{
		label: string;
		icon?: IconName;
		/** Formatted value ("$4.82M"); the tile does not abbreviate. */
		value?: string | number;
		/** Delta words, e.g. "Up 6.1%" or "Unchanged". */
		delta?: string;
		trend?: "up" | "down" | "flat";
		/** What the delta is measured against, e.g. "vs April". */
		vs?: string;
		judgement?: "good" | "bad";
		/** Helper text at the foot of the tile. */
		hint?: string;
		loading?: boolean;
		/** Make the label a heading of this level. */
		level?: 2 | 3 | 4;
	}>(),
	{ trend: "up" },
);

const arrow = computed(() =>
	props.trend === "down" ? "ri-arrow-down-line" : props.trend === "flat" ? "ri-arrow-right-line" : "ri-arrow-up-line",
);
const iconCls = computed(() => (props.icon ? (props.icon.startsWith("ri-") ? props.icon : `ri-${props.icon}`) : ""));
</script>

<template>
	<article class="card kpi" :aria-busy="loading || undefined">
		<div class="kpi__top">
			<component :is="level ? `h${level}` : 'p'" class="kpi__l">{{ label }}</component>
			<i v-if="icon" class="kpi__ico" :class="iconCls" aria-hidden="true"></i>
		</div>
		<template v-if="loading">
			<span class="skel kpi__sk kpi__sk--v"></span>
			<span class="skel kpi__sk kpi__sk--d"></span>
			<span class="skel kpi__sk kpi__sk--h"></span>
			<span class="sr">Loading</span>
		</template>
		<template v-else>
			<p class="kpi__v">{{ value }}</p>
			<p v-if="delta" class="kpi__d" :class="judgement ? `kpi__d--${judgement}` : undefined">
				<i :class="arrow" aria-hidden="true"></i>{{ delta }}<span v-if="vs" class="kpi__vs">{{ vs }}</span>
			</p>
			<p v-if="hint" class="kpi__h">{{ hint }}</p>
		</template>
	</article>
</template>
