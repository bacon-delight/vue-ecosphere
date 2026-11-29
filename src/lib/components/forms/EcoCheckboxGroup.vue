<script setup lang="ts" generic="V extends string | number">
/**
 * CheckboxGroup — related checkboxes under one legend (`fieldset.checkgroup`). `row` lays short
 * options side by side. An error shows once, under the group, and marks every box invalid.
 */
import { computed } from "vue";
import EcoCheckbox from "./EcoCheckbox.vue";
import { useEcoId } from "../../composables/useEcoId";
import type { EcoOption } from "../../types";

defineOptions({ name: "EcoCheckboxGroup" });

const props = defineProps<{
	options: EcoOption<V>[];
	/** Legend (`field__l`). */
	label?: string;
	required?: boolean;
	hint?: string;
	/** One message for the whole group. */
	error?: string;
	invalid?: boolean;
	/** Lay the options out in a row (`checkgroup--row`). */
	row?: boolean;
	disabled?: boolean;
	name?: string;
}>();

const model = defineModel<V[]>({ default: () => [] });

const describedId = useEcoId("cg");
const isInvalid = computed(() => props.invalid || !!props.error);

function toggle(value: V, on: boolean) {
	const rest = model.value.filter((v) => v !== value);
	model.value = on ? [...rest, value] : rest;
}
</script>

<template>
	<fieldset
		class="checkgroup"
		:class="{ 'checkgroup--row': row }"
		:aria-describedby="error || hint ? describedId : undefined"
	>
		<legend v-if="label || $slots.label" class="field__l">
			<slot name="label">{{ label }}</slot><i v-if="required" class="req" aria-hidden="true">*</i>
		</legend>
		<div class="checkgroup__list">
			<EcoCheckbox
				v-for="o in options"
				:key="String(o.value)"
				:model-value="model.includes(o.value)"
				:label="o.label"
				:hint="o.hint"
				:value="String(o.value)"
				:name="name"
				:disabled="disabled || o.disabled"
				:invalid="isInvalid"
				@update:model-value="toggle(o.value, $event)"
			/>
		</div>
		<p v-if="error" :id="describedId" class="field__err">
			<i class="ri-error-warning-line" aria-hidden="true"></i>{{ error }}
		</p>
		<p v-else-if="hint" :id="describedId" class="field__hint">{{ hint }}</p>
	</fieldset>
</template>
