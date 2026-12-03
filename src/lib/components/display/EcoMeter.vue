<script setup lang="ts">
/**
 * Meter — one proportion, as a 6px bar (one column of many: a table cell, beside a label, down a
 * list) or a 92px ring (a single figure leading a card). Always paired with its figure. `state`
 * colours the fill by state, not by value: use it only where high and low genuinely mean good
 * and bad. The bar or ring is a `role="meter"` (0–100) for assistive tech; a ring is named by its
 * `label`, and a bar needs an `aria-label` (or `aria-labelledby`) saying what it measures.
 */
import { computed, useAttrs } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import type { MeterForm, MeterState } from "./types";

defineOptions({ name: "EcoMeter", inheritAttrs: false });

const props = withDefaults(
	defineProps<{
		/** Proportion, 0–100. */
		value: number;
		form?: MeterForm;
		state?: MeterState;
		/** Ring caption below the figure ("Attendance"); it also names the meter. */
		label?: string;
		/** Show the figure beside a bar. Off only when the figure is printed elsewhere in the row. */
		showValue?: boolean;
	}>(),
	{ form: "bar", showValue: true },
);

const attrs = useAttrs();
const labelId = useEcoId("meter-l");

const pct = computed(() => Math.min(100, Math.max(0, Number(props.value) || 0)));
const figure = computed(() => `${Math.round(pct.value)}%`);

/* The value and its name go on the element that draws the proportion (`ring` or `bar`). */
const meter = computed(() => ({
	role: "meter",
	"aria-valuemin": 0,
	"aria-valuemax": 100,
	"aria-valuenow": Math.round(pct.value),
	"aria-valuetext": figure.value,
	"aria-label": attrs["aria-label"] as string | undefined,
	"aria-labelledby":
		(attrs["aria-labelledby"] as string | undefined) ?? (props.form === "ring" && props.label ? labelId : undefined),
}));
/* Everything else (class, style, data-*, listeners) stays on the outermost element. */
const rest = computed(() => {
	const { "aria-label": _l, "aria-labelledby": _b, ...r } = attrs;
	return r;
});
</script>

<template>
	<div v-if="form === 'ring' && label" v-bind="rest" style="text-align: center">
		<div :class="['ring', { [`ring--${state}`]: state }]" :style="{ '--v': `${pct}%` }" v-bind="meter"><b><slot>{{ figure }}</slot></b></div>
		<p :id="labelId" class="eyebrow" style="margin-top: 10px">{{ label }}</p>
	</div>
	<div v-else-if="form === 'ring'" v-bind="{ ...rest, ...meter }" :class="['ring', { [`ring--${state}`]: state }]" :style="{ '--v': `${pct}%` }"><b><slot>{{ figure }}</slot></b></div>
	<span v-else-if="showValue" v-bind="rest" class="cline"
		><span :class="['bar', { [`bar--${state}`]: state }]" v-bind="meter"><span :style="{ width: `${pct}%` }"></span></span
		><span class="num" style="width: 38px; text-align: right; font-size: 12px; color: var(--text-muted)"><slot>{{ figure }}</slot></span></span
	>
	<span v-else v-bind="{ ...rest, ...meter }" :class="['bar', { [`bar--${state}`]: state }]"><span :style="{ width: `${pct}%` }"></span></span>
</template>
