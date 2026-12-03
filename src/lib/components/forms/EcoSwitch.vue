<script setup lang="ts">
/**
 * Switch — an on/off setting that takes effect the moment it flips ("Email me when a request is
 * assigned"). When the choice only applies on Save, use a Checkbox instead. Write the label as
 * the thing that is true while the switch is on, never "Enable …", and do not add an On/Off word
 * beside it: the track already says so. A native `input type="checkbox" role="switch"`, so it
 * posts with a form and Space toggles it; the whole line is the label. Set `loading` while the
 * change saves: the switch is `aria-busy` and ignores input until it clears. Extra attributes
 * (aria-label for a switch without a visible label, value, listeners) go to the `<input>`.
 */
import { computed } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import { useFieldAttrs } from "./useFieldAttrs";

defineOptions({ name: "EcoSwitch", inheritAttrs: false });

const props = withDefaults(
	defineProps<{
		/** Visible label beside the track: the thing that is true while it is on. The default slot overrides it. */
		label?: string;
		/** Second line under the label (`switch__h`), wired with `aria-describedby`; say why it is disabled here. */
		hint?: string;
		disabled?: boolean;
		/** A save in flight: `aria-busy`, a small indicator in the thumb, and the switch ignores input. */
		loading?: boolean;
		/** `sm` for dense rows and table cells. */
		size?: "md" | "sm";
		/** Native name attribute; the form posts `on` (or `value`) while it is on. */
		name?: string;
		/** Input id; generated when omitted. */
		id?: string;
	}>(),
	{ size: "md" },
);

/** On state. */
const model = defineModel<boolean>({ default: false });

const autoId = useEcoId("sw");
const inputId = computed(() => props.id ?? autoId);
const hintId = `${autoId}-h`;
const busy = computed(() => props.loading && !props.disabled);
const { rootAttrs, controlAttrs, describedBy } = useFieldAttrs();

/** Space and label clicks both arrive as a click on the input: cancel it while busy. */
function onClick(e: MouseEvent) {
	if (busy.value) e.preventDefault();
}
</script>

<template>
	<label
		v-bind="rootAttrs"
		class="switch"
		:class="{ 'switch--sm': size === 'sm', 'is-busy': busy, 'is-disabled': disabled }"
	>
		<span class="switch__ctl">
			<input
				v-bind="controlAttrs"
				:id="inputId"
				v-model="model"
				class="switch__in"
				type="checkbox"
				role="switch"
				:name="name"
				:disabled="disabled"
				:aria-checked="model ? 'true' : 'false'"
				:aria-busy="busy ? 'true' : undefined"
				:aria-describedby="describedBy(hint || $slots.hint ? hintId : undefined)"
				@click="onClick"
			/>
			<span class="switch__track" aria-hidden="true"><span class="switch__thumb"></span></span>
		</span>
		<span v-if="hint || $slots.hint" class="switch__b"
			><span><slot>{{ label }}</slot></span
			><span :id="hintId" class="switch__h"><slot name="hint">{{ hint }}</slot></span></span
		>
		<span v-else-if="label || $slots.default" class="switch__b"><span><slot>{{ label }}</slot></span></span>
	</label>
</template>
