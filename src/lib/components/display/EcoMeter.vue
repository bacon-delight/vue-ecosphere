<script setup lang="ts">
/**
 * Meter — one proportion, as a 6px bar (one column of many: a table cell, beside a label, down a
 * list) or a 92px ring (a single figure leading a card). Always paired with its figure. `state`
 * colours the fill by state, not by value: use it only where high and low genuinely mean good
 * and bad.
 */
import { computed } from "vue";
import type { MeterForm, MeterState } from "./types";

defineOptions({ name: "EcoMeter" });

const props = withDefaults(
	defineProps<{
		/** Proportion, 0–100. */
		value: number;
		form?: MeterForm;
		state?: MeterState;
		/** Ring caption below the figure ("Attendance"). */
		label?: string;
		/** Show the figure beside a bar. Off only when the figure is printed elsewhere in the row. */
		showValue?: boolean;
	}>(),
	{ form: "bar", showValue: true },
);

const pct = computed(() => Math.min(100, Math.max(0, Number(props.value) || 0)));
const figure = computed(() => `${Math.round(pct.value)}%`);
</script>

<template>
	<div v-if="form === 'ring' && label" style="text-align: center">
		<div :class="['ring', { [`ring--${state}`]: state }]" :style="{ '--v': `${pct}%` }"><b><slot>{{ figure }}</slot></b></div>
		<p class="eyebrow" style="margin-top: 10px">{{ label }}</p>
	</div>
	<div v-else-if="form === 'ring'" :class="['ring', { [`ring--${state}`]: state }]" :style="{ '--v': `${pct}%` }"><b><slot>{{ figure }}</slot></b></div>
	<span v-else-if="showValue" class="cline"
		><span :class="['bar', { [`bar--${state}`]: state }]"><span :style="{ width: `${pct}%` }"></span></span
		><span class="num" style="width: 38px; text-align: right; font-size: 12px; color: var(--text-muted)"><slot>{{ figure }}</slot></span></span
	>
	<span v-else :class="['bar', { [`bar--${state}`]: state }]"><span :style="{ width: `${pct}%` }"></span></span>
</template>
