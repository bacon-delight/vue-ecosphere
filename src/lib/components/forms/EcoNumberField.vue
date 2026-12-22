<script setup lang="ts">
/**
 * NumberField — a figure you can edit (`input--num`, tabular figures), with optional steppers
 * and a unit inside the box. A text input with `inputmode="numeric"` (`"decimal"` when `step` is
 * fractional; pass `inputmode` to choose), never `type="number"`. While the box holds text that is
 * not a number the model is `null` and the input is `aria-invalid`, so a form never saves a value
 * the box does not show. Use the steppers only where a person nudges the value; they disable at
 * the end of the range. A typed figure outside `min`/`max` is kept as typed and flagged: the input is
 * `aria-invalid` and the field shows a range error (`rangeError`, or a generated "Enter a number from
 * 0 to 50."), so a typo is never silently turned into a different, valid-looking figure. The model
 * still holds the typed figure; check the range before saving. Set `clamp` to pull a typed figure
 * back to the nearest bound on blur instead. Say the range in the hint so the limit is known up front.
 * A figure the parent does not take is left alone while typing; once the field is left, or after a
 * step, the box shows the model again.
 */
import { computed, nextTick, ref, watch } from "vue";
import EcoField from "./EcoField.vue";
import { useEcoId } from "../../composables/useEcoId";
import { useFieldAttrs } from "./useFieldAttrs";
import { useOffer } from "./useOffer";
import { useUnusable } from "./useUnusable";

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
		/** Pull a typed figure outside `min`/`max` back to the nearest bound on blur, instead of flagging it. */
		clamp?: boolean;
		/** Error shown while the figure is outside `min`/`max`. Defaults to a sentence naming the range. */
		rangeError?: string;
	}>(),
	{ step: 1, stepper: false, increaseLabel: "Increase", decreaseLabel: "Decrease", clamp: false },
);

const model = defineModel<number | null>({ default: null });
/** True while the field shows text that cannot be used ("4o", or "-" alone), so it is not the model's
 * value. The field sets it; setting it from outside does nothing. */
const unusable = defineModel<boolean>("unusable", { default: false });

const autoId = useEcoId("nf");
const inputId = computed(() => props.id ?? autoId);
const describedId = `${autoId}-d`;
const { rootAttrs, controlAttrs, describedBy } = useFieldAttrs();

const textOf = (v: number | null) => (v == null ? "" : String(v));
const text = ref(textOf(model.value));
watch(model, (v) => {
	if (parse(text.value) !== v) text.value = textOf(v);
});
/** Put the model back over a figure, or an empty box, that the parent did not take. Text that is not
 * a number stays, flagged, so that a typo can be corrected. */
function showModel() {
	if (!notNumber.value && parse(text.value) !== model.value) text.value = textOf(model.value);
}
const offer = useOffer(model, showModel);

function clean(s: string) {
	return s.trim().replace(/,/g, "");
}
function parse(s: string): number | null {
	const t = clean(s);
	if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
	return Number(t);
}
const notNumber = computed(() => clean(text.value) !== "" && parse(text.value) == null);
useUnusable(unusable, notNumber);
/* Text that is not a number and is not on its way to one ("-", "." while typing). */
const unparsable = computed(() => notNumber.value && !/^-?\.?$/.test(clean(text.value)));
/* Out of range, judged once the person leaves the field ("1" on the way to "12" may sit below min),
 * or at once above a non-negative max, which more digits can never bring back. */
const focused = ref(false);
const outOfRange = computed(() => {
	const v = model.value;
	if (v == null || props.clamp) return false;
	const below = props.min != null && v < props.min;
	const above = props.max != null && v > props.max;
	if (focused.value) return above && props.max! >= 0;
	return below || above;
});
const rangeText = computed(() => {
	if (props.rangeError) return props.rangeError;
	if (props.min != null && props.max != null) return `Enter a number from ${props.min} to ${props.max}.`;
	if (props.min != null) return `Enter ${props.min} or more.`;
	return `Enter ${props.max} or less.`;
});
/* The caller's own error wins; otherwise the range error takes the hint's line. */
const shownError = computed(() => props.error || (outOfRange.value ? rangeText.value : undefined));
const isInvalid = computed(() => props.invalid || !!shownError.value || unparsable.value);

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
	text.value = String(next);
	offer(next);
}

// Typing is left alone mid-entry ("1" on the way to "12" may sit below min). With `clamp`, the
// bound applies once the person leaves the field; otherwise the figure stays and is flagged.
function onBlur() {
	focused.value = false;
	const next = props.clamp && model.value != null ? clamp(model.value) : model.value;
	if (next === model.value) {
		// The last keystroke's parent may not have had its tick yet.
		nextTick(showModel);
		return;
	}
	text.value = String(next);
	offer(next);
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
		:error="shownError"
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
				:aria-describedby="describedBy(shownError || hint ? describedId : undefined)"
				@input="onInput"
				@keydown="onKey"
				@focus="focused = true"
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
			:aria-describedby="describedBy(shownError || hint ? describedId : undefined)"
			@input="onInput"
			@keydown="onKey"
			@focus="focused = true"
			@blur="onBlur"
		/>
	</EcoField>
</template>
