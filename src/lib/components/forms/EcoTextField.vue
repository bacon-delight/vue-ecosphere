<script setup lang="ts">
/**
 * TextField — a labelled `input` with an optional required mark and one line of help.
 * Put a glyph inside the box with `icon` (or `iconEnd`); the glyph is inert and never a button.
 * For a password, add `reveal`: an eye button at the end of the box shows and hides what was
 * typed (it takes the end of the box over `iconEnd`). Extra attributes (name, autocomplete,
 * inputmode, listeners) go to the `<input>`.
 */
import { computed, ref } from "vue";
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
		/** Trailing glyph inside the box (`ifield--end`). Ignored while `reveal` shows its button. */
		iconEnd?: IconName;
		/** With `type="password"`: a show/hide button at the end of the box (`aria-pressed` while shown). */
		reveal?: boolean;
		/** Accessible name of the reveal button while the password is hidden. */
		showLabel?: string;
		/** Accessible name of the reveal button while the password is shown. */
		hideLabel?: string;
	}>(),
	{ type: "text", reveal: false, showLabel: "Show password", hideLabel: "Hide password" },
);

const model = defineModel<string>({ default: "" });

const autoId = useEcoId("tf");
const inputId = computed(() => props.id ?? autoId);
const describedId = `${autoId}-d`;
const isInvalid = computed(() => props.invalid || !!props.error);

const canReveal = computed(() => props.reveal && props.type === "password");
const shown = ref(false);
const inputType = computed(() => (canReveal.value && shown.value ? "text" : props.type));

const glyph = computed(() => props.icon ?? (canReveal.value ? undefined : props.iconEnd));
const glyphAtEnd = computed(() => !props.icon && !!glyph.value);
const { rootAttrs, controlAttrs, describedBy } = useFieldAttrs();

/* Not `v-model`: on a `type="number"` input it casts to a number, and the model is a string. The
   text is reported as typed, once an IME composition (if any) is done. */
function onInput(e: Event) {
	if ((e as InputEvent).isComposing) return;
	model.value = (e.target as HTMLInputElement).value;
}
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
		<span
			v-if="glyph || canReveal"
			class="ifield"
			:class="{ 'ifield--end': glyphAtEnd, 'ifield--reveal': canReveal }"
		>
			<EcoIcon v-if="glyph" :name="glyph" class="ifield__ico" />
			<input
				v-bind="controlAttrs"
				:id="inputId"
				:value="model"
				@input="onInput"
				@compositionend="onInput"
				class="input"
				:type="inputType"
				:placeholder="placeholder"
				:disabled="disabled"
				:readonly="readonly"
				:aria-invalid="isInvalid ? 'true' : undefined"
				:aria-describedby="describedBy(error || hint ? describedId : undefined)"
			/>
			<button
				v-if="canReveal"
				class="iconbtn iconbtn--sm ifield__btn"
				type="button"
				:aria-label="shown ? hideLabel : showLabel"
				:aria-pressed="shown ? 'true' : 'false'"
				:aria-controls="inputId"
				:disabled="disabled"
				@click="shown = !shown"
			>
				<EcoIcon :name="shown ? 'eye-off-line' : 'eye-line'" />
			</button>
		</span>
		<input
			v-else
			v-bind="controlAttrs"
			:id="inputId"
			:value="model"
				@input="onInput"
				@compositionend="onInput"
			class="input"
			:type="type"
			:placeholder="placeholder"
			:disabled="disabled"
			:readonly="readonly"
			:aria-invalid="isInvalid ? 'true' : undefined"
			:aria-describedby="describedBy(error || hint ? describedId : undefined)"
		/>
	</EcoField>
</template>
