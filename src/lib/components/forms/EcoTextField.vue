<script setup lang="ts">
/**
 * TextField — a labelled `input` with an optional required mark and one line of help.
 * Put a glyph inside the box with `icon` (or `iconEnd`); the glyph is inert and never a button.
 * Extra attributes (name, autocomplete, inputmode, listeners) go to the `<input>`.
 */
import { computed } from "vue";
import EcoField from "./EcoField.vue";
import EcoIcon from "../general/EcoIcon.vue";
import { useEcoId } from "../../composables/useEcoId";
import { useFieldAttrs } from "./useFieldAttrs";
import type { IconName } from "../../types";

defineOptions({ name: "EcoTextField", inheritAttrs: false });

const props = withDefaults(
	defineProps<{
		label?: string;
		required?: boolean;
		hint?: string;
		error?: string;
		invalid?: boolean;
		first?: boolean;
		disabled?: boolean;
		readonly?: boolean;
		id?: string;
		type?: "text" | "email" | "password" | "tel" | "url" | "search" | "number";
		placeholder?: string;
		/** Leading glyph inside the box (`ifield` + `ifield__ico`). */
		icon?: IconName;
		/** Trailing glyph inside the box (`ifield--end`). */
		iconEnd?: IconName;
	}>(),
	{ type: "text" },
);

const model = defineModel<string>({ default: "" });

const autoId = useEcoId("tf");
const inputId = computed(() => props.id ?? autoId);
const describedId = `${autoId}-d`;
const isInvalid = computed(() => props.invalid || !!props.error);
const glyph = computed(() => props.icon ?? props.iconEnd);
const { rootAttrs, controlAttrs } = useFieldAttrs();
</script>

<template>
	<EcoField
		v-bind="rootAttrs"
		:label="label"
		:required="required"
		:hint="hint"
		:error="error"
		:first="first"
		:for="inputId"
		:described-id="describedId"
	>
		<template v-if="$slots.label" #label><slot name="label" /></template>
		<span v-if="glyph" class="ifield" :class="{ 'ifield--end': !icon && iconEnd }">
			<EcoIcon :name="glyph" class="ifield__ico" />
			<input
				v-bind="controlAttrs"
				:id="inputId"
				v-model="model"
				class="input"
				:type="type"
				:placeholder="placeholder"
				:disabled="disabled"
				:readonly="readonly"
				:aria-invalid="isInvalid ? 'true' : undefined"
				:aria-describedby="error || hint ? describedId : undefined"
			/>
		</span>
		<input
			v-else
			v-bind="controlAttrs"
			:id="inputId"
			v-model="model"
			class="input"
			:type="type"
			:placeholder="placeholder"
			:disabled="disabled"
			:readonly="readonly"
			:aria-invalid="isInvalid ? 'true' : undefined"
			:aria-describedby="error || hint ? describedId : undefined"
		/>
	</EcoField>
</template>
