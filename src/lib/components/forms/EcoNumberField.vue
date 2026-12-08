<script setup lang="ts">
/**
 * NumberField — a figure you can edit (`input--num`, tabular figures), with optional steppers
 * and a unit inside the box. A text input with `inputmode="numeric"` (`"decimal"` when `step` is
 * fractional; pass `inputmode` to choose), never `type="number"`. While the box holds text that is
 * not a number the model is `null` and the input is `aria-invalid`, so a form never saves a value
 * the box does not show. Use the steppers only where a person nudges the value; they disable at
 * the end of the range. A typed figure outside `min`/`max` is pulled back to the nearest bound when
 * the field is left. Say the range in the hint so the limit is known before the field refuses it.
 */
import { computed, ref, watch } from "vue";
import EcoField from "./EcoField.vue";
import { useEcoId } from "../../composables/useEcoId";
import { useFieldAttrs } from "./useFieldAttrs";

defineOptions({ name: "EcoNumberField", inheritAttrs: false });

const props = withDefaults(
	defineProps<{
		label?: string;
		required?: boolean;
		hint?: string;
		error?: string;
		invalid?: boolean;
		first?: boolean;
		disabled?: boolean;
		id?: string;
		placeholder?: string;
		min?: number;
		max?: number;
		step?: number;
		/** Show the decrease and increase `stepper__b` buttons, side by side. */
		stepper?: boolean;
		/** Unit inside the box (`input__unit`), e.g. "sec". */
		unit?: string;
		increaseLabel?: string;
		decreaseLabel?: string;
	}>(),
	{ step: 1, stepper: false, increaseLabel: "Increase", decreaseLabel: "Decrease" },
);

const model = defineModel<number | null>({ default: null });

const autoId = useEcoId("nf");
const inputId = computed(() => props.id ?? autoId);
const describedId = `${autoId}-d`;
const { rootAttrs, controlAttrs, describedBy } = useFieldAttrs();

const text = ref(model.value == null ? "" : String(model.value));
watch(model, (v) => {
	if (parse(text.value) !== v) text.value = v == null ? "" : String(v);
});

function clean(s: string) {
	return s.trim().replace(/,/g, "");
}
function parse(s: string): number | null {
	const t = clean(s);
	if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
	return Number(t);
}
/* Text that is not a number and is not on its way to one ("-", "." while typing). */
const unparsable = computed(() => {
	const t = clean(text.value);
	return t !== "" && !/^-?\.?$/.test(t) && parse(t) == null;
});
const isInvalid = computed(() => props.invalid || !!props.error || unparsable.value);

const decimals = computed(() => (String(props.step).split(".")[1] ?? "").length);
const inputMode = computed(() => (decimals.value > 0 ? "decimal" : "numeric"));
function round(n: number) {
	return Number(n.toFixed(decimals.value));
}
/** Touch keypad: the numeric pad has no decimal point, so a fractional step needs `decimal`. */

function onInput(e: Event) {
	text.value = (e.target as HTMLInputElement).value;
	// Unparsable text clears the model rather than leaving the last valid number behind it.
	model.value = parse(text.value);
}

function clamp(n: number) {
	if (props.min != null) n = Math.max(props.min, n);
	if (props.max != null) n = Math.min(props.max, n);
	return n;
}

function nudge(dir: 1 | -1) {
	if (props.disabled) return;
	const base = model.value ?? props.min ?? 0;
	const next = clamp(round(base + dir * props.step));
	model.value = next;
	text.value = String(next);
}

// Typing is left alone mid-entry ("1" on the way to "12" may sit below min); the bound applies
// once the person leaves the field, the way the steppers already respect it.
function onBlur() {
	if (model.value == null) return;
	const next = clamp(model.value);
	if (next === model.value) return;
	model.value = next;
	text.value = String(next);
}

function onKey(e: KeyboardEvent) {
	if (e.key === "ArrowUp") {
		e.preventDefault();
		nudge(1);
	} else if (e.key === "ArrowDown") {
		e.preventDefault();
		nudge(-1);
	}
}

const atMax = computed(() => props.max != null && model.value != null && model.value >= props.max);
const atMin = computed(() => props.min != null && model.value != null && model.value <= props.min);
const wrapped = computed(() => props.stepper || !!props.unit);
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
		<span v-if="wrapped" class="stepper">
			<input
				:inputmode="inputMode"
				v-bind="controlAttrs"
				:id="inputId"
				class="input input--num"
				type="text"
				autocomplete="off"
				:value="text"
				:placeholder="placeholder"
				:disabled="disabled"
				:style="unit ? { paddingRight: stepper ? '108px' : '56px' } : undefined"
				:aria-invalid="isInvalid ? 'true' : undefined"
				:aria-describedby="describedBy(error || hint ? describedId : undefined)"
				@input="onInput"
				@keydown="onKey"
				@blur="onBlur"
			/>
			<span v-if="unit" class="input__unit" :style="stepper ? undefined : { right: '14px' }">{{ unit }}</span>
			<template v-if="stepper">
				<button
					class="stepper__b stepper__b--dn"
					type="button"
					:aria-label="decreaseLabel"
					:aria-controls="inputId"
					:disabled="disabled || atMin"
					@click="nudge(-1)"
				>
					<i class="ri-subtract-line" aria-hidden="true"></i>
				</button>
				<button
					class="stepper__b stepper__b--up"
					type="button"
					:aria-label="increaseLabel"
					:aria-controls="inputId"
					:disabled="disabled || atMax"
					@click="nudge(1)"
				>
					<i class="ri-add-line" aria-hidden="true"></i>
				</button>
			</template>
		</span>
		<input
			v-else
			:inputmode="inputMode"
			v-bind="controlAttrs"
			:id="inputId"
			class="input input--num"
			type="text"
			autocomplete="off"
			:value="text"
			:placeholder="placeholder"
			:disabled="disabled"
			:style="unit ? { paddingRight: stepper ? '108px' : '56px' } : undefined"
			:aria-invalid="isInvalid ? 'true' : undefined"
			:aria-describedby="describedBy(error || hint ? describedId : undefined)"
			@input="onInput"
			@keydown="onKey"
			@blur="onBlur"
		/>
	</EcoField>
</template>
