<script setup lang="ts">
/**
 * Checkbox — a labelled on/off choice: the native `cbox` inside a `checkbox` label, so the whole
 * line toggles. Write the label as the thing that becomes true when checked. Set `indeterminate`
 * on a parent box whose children are partly checked (it is a property, not an attribute).
 */
import { ref, watchEffect } from "vue";
import { useEcoId } from "../../composables/useEcoId";

defineOptions({ name: "EcoCheckbox" });

const props = defineProps<{
	label?: string;
	/** Second line (`checkbox__h`), e.g. why the box is disabled. */
	hint?: string;
	indeterminate?: boolean;
	disabled?: boolean;
	/** Sets `aria-invalid` (a group shows one `field__err` for all its boxes). */
	invalid?: boolean;
	/** Native value attribute. */
	value?: string;
	name?: string;
}>();

const model = defineModel<boolean>({ default: false });

const box = ref<HTMLInputElement | null>(null);
const hintId = useEcoId("cbh");

watchEffect(() => {
	if (box.value) box.value.indeterminate = !!props.indeterminate;
});
</script>

<template>
	<label class="checkbox">
		<input
			ref="box"
			v-model="model"
			class="cbox"
			type="checkbox"
			:value="value"
			:name="name"
			:disabled="disabled"
			:aria-invalid="invalid ? 'true' : undefined"
			:aria-describedby="hint || $slots.hint ? hintId : undefined"
		/>
		<span v-if="hint || $slots.hint" class="checkbox__b"
			><span><slot>{{ label }}</slot></span
			><span :id="hintId" class="checkbox__h"><slot name="hint">{{ hint }}</slot></span></span
		>
		<span v-else class="checkbox__b"><span><slot>{{ label }}</slot></span></span>
	</label>
</template>
