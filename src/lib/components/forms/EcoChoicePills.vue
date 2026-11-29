<script setup lang="ts" generic="V extends string | number">
/**
 * ChoicePills — many small values chosen at once: sections, working days, periods.
 * Short values, a closed set, several picked. `addable` puts one dashed `pill--add` at the end:
 * the escape from the enumeration ("Stream instead"), not another value in it.
 */
import type { EcoOption } from "../../types";

defineOptions({ name: "EcoChoicePills" });

withDefaults(
	defineProps<{
		options: EcoOption<V>[];
		/** Accessible name of the group. */
		label?: string;
		/** Show the trailing `pill--add`. */
		addable?: boolean;
		addLabel?: string;
		disabled?: boolean;
	}>(),
	{ addLabel: "Add" },
);

const emit = defineEmits<{ add: [] }>();
const model = defineModel<V[]>({ default: () => [] });

function toggle(v: V) {
	model.value = model.value.includes(v) ? model.value.filter((x) => x !== v) : [...model.value, v];
}
</script>

<template>
	<div class="pills" role="group" :aria-label="label">
		<button
			v-for="o in options"
			:key="String(o.value)"
			class="pill"
			:class="{ on: model.includes(o.value) }"
			type="button"
			:aria-pressed="model.includes(o.value) ? 'true' : 'false'"
			:disabled="disabled || o.disabled"
			@click="toggle(o.value)"
		>
			{{ o.label }}
		</button>
		<button v-if="addable" class="pill pill--add" type="button" :disabled="disabled" @click="emit('add')">
			<slot name="add">{{ addLabel }}</slot>
		</button>
	</div>
</template>
