<script setup lang="ts">
/**
 * EmailField — the mail glyph inside the box (`ifield`) and `type="email"` for the right keyboard.
 * It validates on blur, not on every keystroke, and says what is missing rather than "invalid email".
 * An `error` you pass always wins over the built-in check.
 */
import { computed, ref } from "vue";
import EcoTextField from "./EcoTextField.vue";

defineOptions({ name: "EcoEmailField" });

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
		/** Check the address on blur and show what is missing. */
		validate?: boolean;
	}>(),
	{ validate: true },
);

const emit = defineEmits<{ validate: [valid: boolean] }>();

const model = defineModel<string>({ default: "" });
const checked = ref<string | undefined>();

/** The reason an address is not valid, or undefined. */
function problem(v: string): string | undefined {
	const s = v.trim();
	if (!s) return undefined;
	const at = s.indexOf("@");
	if (at < 0) return "That address is missing an @, like name@company.com.";
	if (at === 0) return "That address is missing the name before the @.";
	const domain = s.slice(at + 1);
	if (!domain) return "That address is missing a domain after the @.";
	if (/\s/.test(s) || s.indexOf("@", at + 1) >= 0) return "An address has one @ and no spaces.";
	if (!/\.[^.]{2,}$/.test(domain)) return "That address is missing a domain, like .com.";
	return undefined;
}

const valueOf = (e: Event) => (e.target as HTMLInputElement).value;

function onBlur(e: Event) {
	if (!props.validate) return;
	checked.value = problem(valueOf(e));
	emit("validate", !checked.value);
}

function onInput(e: Event) {
	// Clear a shown error as soon as the address becomes valid; never add one while typing.
	if (checked.value && !problem(valueOf(e))) checked.value = undefined;
}

const shownError = computed(() => props.error ?? checked.value);
</script>

<template>
	<EcoTextField
		v-model="model"
		type="email"
		icon="mail-line"
		inputmode="email"
		autocomplete="email"
		:label="label"
		:required="required"
		:hint="hint"
		:error="shownError"
		:invalid="invalid"
		:first="first"
		:disabled="disabled"
		:readonly="readonly"
		:id="id"
		:placeholder="placeholder"
		@blur="onBlur"
		@input="onInput"
	/>
</template>
