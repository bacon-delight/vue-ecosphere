<script setup lang="ts">
/**
 * Field — the label, the control and one line of help. A `field__hint` says the format;
 * a `field__err` replaces it when the value is wrong. Never stack the two.
 * Every form control in this group renders inside one; use it directly to label your own control.
 */
defineOptions({ name: "EcoField" });

withDefaults(
	defineProps<{
		label?: string;
		required?: boolean;
		hint?: string;
		/** Replaces the hint while set. */
		error?: string;
		/** First field in its container (`field--first`). */
		first?: boolean;
		/** Id of the control the label names: renders a `<label for>`. Without it the label is a `<span>`. */
		for?: string;
		/** Id for the label element (for `aria-labelledby`). */
		labelId?: string;
		/** Id given to the hint or error (for the control's `aria-describedby`). */
		describedId?: string;
		/**
		 * For a control that is a plain `<div>` until it has a label, hint or error: leaves the `field`
		 * classes off, so that the element, and the focus in it, stays when one appears.
		 * @internal
		 */
		bare?: boolean;
	}>(),
	{ required: false, first: false, bare: false },
);
</script>

<template>
	<div v-bind="bare ? {} : { class: ['field', { 'field--first': first }] }">
		<label v-if="(label || $slots.label) && $props.for" :id="labelId" class="field__l" :for="$props.for"
			><slot name="label">{{ label }}</slot><i v-if="required" class="req" aria-hidden="true">*</i></label
		>
		<span v-else-if="label || $slots.label" :id="labelId" class="field__l"
			><slot name="label">{{ label }}</slot><i v-if="required" class="req" aria-hidden="true">*</i></span
		>
		<slot />
		<slot name="foot">
			<p v-if="error || $slots.error" :id="describedId" class="field__err">
				<i class="ri-error-warning-line" aria-hidden="true"></i><slot name="error">{{ error }}</slot>
			</p>
			<p v-else-if="hint || $slots.hint" :id="describedId" class="field__hint"><slot name="hint">{{ hint }}</slot></p>
		</slot>
		<slot name="after" />
	</div>
</template>
