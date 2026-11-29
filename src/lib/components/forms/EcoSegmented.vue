<script setup lang="ts" generic="V extends string | number">
/**
 * Segmented — one choice over a few exclusive options (up to about six), all visible at once.
 * Put the count inside the option ("Received 78") so the control doubles as the summary.
 * `mark` colours the selected option in a register (present, absent, late); `tight` narrows it
 * for a control that repeats down a column.
 */
import type { EcoSegmentedOption } from "./types";

defineOptions({ name: "EcoSegmented" });

defineProps<{
	options: EcoSegmentedOption<V>[];
	/** Accessible name of the group. */
	label?: string;
	/** Narrow padding (`seg--tight`). */
	tight?: boolean;
	disabled?: boolean;
}>();

const model = defineModel<V | null>({ default: null });
</script>

<template>
	<div class="seg" :class="{ 'seg--tight': tight }" role="group" :aria-label="label">
		<button
			v-for="o in options"
			:key="String(o.value)"
			:class="{ on: o.value === model, [`on--${o.mark}`]: o.value === model && !!o.mark }"
			type="button"
			:aria-pressed="o.value === model ? 'true' : 'false'"
			:disabled="disabled || o.disabled"
			@click="model = o.value"
		>
			{{ o.count != null ? `${o.label} ${o.count}` : o.label }}
		</button>
	</div>
</template>
