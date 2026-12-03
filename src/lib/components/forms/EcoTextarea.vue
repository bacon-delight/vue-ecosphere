<script setup lang="ts">
/**
 * Textarea — the multi-line field in three heights: `sm` for a sentence, `md` for a paragraph,
 * `lg` for a handover note. Show a counter only where a real limit exists (`maxlength`);
 * it turns `is-over` past the limit and the fix goes in the error beside it.
 */
import { computed } from "vue";
import EcoField from "./EcoField.vue";
import { useEcoId } from "../../composables/useEcoId";
import { useFieldAttrs } from "./useFieldAttrs";

defineOptions({ name: "EcoTextarea", inheritAttrs: false });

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
		placeholder?: string;
		size?: "sm" | "md" | "lg";
		/** Character limit: shows the `charcount`. Not enforced natively, so the over-limit state can show. */
		maxlength?: number;
	}>(),
	{ size: "md" },
);

const model = defineModel<string>({ default: "" });

const autoId = useEcoId("ta");
const inputId = computed(() => props.id ?? autoId);
const describedId = `${autoId}-d`;
const count = computed(() => model.value.length);
const over = computed(() => props.maxlength != null && count.value > props.maxlength);
const isInvalid = computed(() => props.invalid || !!props.error);
const { rootAttrs, controlAttrs, describedBy } = useFieldAttrs();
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
		<textarea
			v-bind="controlAttrs"
			:id="inputId"
			v-model="model"
			class="textarea"
			:class="{ 'textarea--sm': size === 'sm', 'textarea--lg': size === 'lg' }"
			:placeholder="placeholder"
			:disabled="disabled"
			:readonly="readonly"
			:aria-invalid="isInvalid ? 'true' : undefined"
			:aria-describedby="describedBy(error || hint ? describedId : undefined)"
		></textarea>
		<template v-if="maxlength != null" #foot>
			<div class="field__foot">
				<span v-if="error" :id="describedId" class="field__err" style="margin-top: 0"
					><i class="ri-error-warning-line" aria-hidden="true"></i>{{ error }}</span
				>
				<span v-else-if="hint" :id="describedId" class="field__hint" style="margin-top: 0">{{ hint }}</span>
				<span v-else></span>
				<span class="charcount" :class="{ 'is-over': over }">{{ count }}/{{ maxlength }}</span>
			</div>
		</template>
	</EcoField>
</template>
