<script setup lang="ts">
/**
 * NumberField — a figure you can edit (`input--num`, tabular figures), with optional steppers
 * and a unit inside the box. A text input with `inputmode="numeric"` (`"decimal"` when `step` is
 * fractional; pass `inputmode` to choose), never `type="number"`. While the box holds text that is
 * not a number the model is `null`, the input is `aria-invalid` and the field says so
 * (`unusableError`), so a form never saves a value the box does not show. Use the steppers only where a person nudges the value; they disable at
 * the end of the range. A typed figure outside `min`/`max` is kept as typed and flagged: the input is
 * `aria-invalid` and the field shows a range error (`rangeError`, or a generated "Enter a number from
 * 0 to 50."), so a typo is never silently turned into a different, valid-looking figure. The model
 * still holds the typed figure; check the range before saving. Set `clamp` to pull a typed figure
 * back to the nearest bound on blur instead. Say the range in the hint so the limit is known up front.
 * A comma is read only as a thousands sign in its place ("1,250", "12,34,567"). Any other comma
 * ("4,5") cannot be used: whether it means 4.5 or 45 is not for the field to guess.
 * A figure the parent does not take is left alone while typing; once the field is left, or after a
 * step, the box shows the model again.
 */
import { computed, nextTick, ref, watch } from "vue";
import EcoField from "./EcoField.vue";
import { useEcoId } from "../../composables/useEcoId";
import { useFieldAttrs } from "./useFieldAttrs";
import { useCommitOnPress } from "./useCommitOnPress";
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
		/** Error shown while the text is not a number. Defaults to a sentence with an example. */
		unusableError?: string;
	}>(),
	{ step: 1, stepper: false, increaseLabel: "Increase", decreaseLabel: "Decrease", clamp: false },
);

const model = defineModel<number | null>({ default: null });
/** True while the field shows text that cannot be used ("4o", or "-" alone), so it is not the model's
 * value. Only the field sets it. */
const unusable = defineModel<boolean>("unusable", { default: false });

const autoId = useEcoId("nf");
const inputId = computed(() => props.id ?? autoId);
const describedId = `${autoId}-d`;
const { rootAttrs, controlAttrs, describedBy } = useFieldAttrs();

const textOf = (v: number | null) => (v == null ? "" : String(v));
const text = ref(textOf(model.value));
/* Being typed in: focused, or the parent is taking the last keystroke. */
const focused = ref(false);
let taking = false;
/* A press outside has already done what leaving the field does. */
let left = false;
watch(model, (v) => {
	left = false;
	// Bad text and an empty model go together while typing. Afterwards an empty model is news from
	// the parent, which had not taken it before, and the text goes.
	const stale = notNumber.value && !focused.value && !taking;
	if (stale || parse(text.value) !== v) text.value = textOf(v);
});
/** Put the model back over a figure, or an empty box, that the parent did not take. Text that is not
 * a number stays, flagged, so that a typo can be corrected. */
function showModel() {
	if (!notNumber.value && parse(text.value) !== model.value) text.value = textOf(model.value);
}
const offer = useOffer(model, showModel);
/** Show the model again, over text that was typed for something else. */
function reset() {
	if (notNumber.value) text.value = textOf(model.value);
	else showModel();
}
watch(
	() => props.disabled,
	(off) => {
		if (!off) return;
		focused.value = false; // a browser sends no `blur` for this
		reset();
	},
);

/* 1250 · 1,250 · 1,234,567 · 12,34,567 (India), each with or without decimals; or .5 */
const NUMBER = /^-?((\d+|[1-9]\d{0,2}(,\d{3})+|[1-9]\d?(,\d{2})+,\d{3})(\.\d*)?|\.\d+)$/;
/* What more digits can still turn into one: "-", ".", "1," and "1,25" before "1,250". */
const ON_ITS_WAY = /^-?(\.?|([1-9]\d{0,2}(,\d{3})*|[1-9]\d?(,\d{2})*),\d{0,2})$/;
function parse(s: string): number | null {
	const t = s.trim();
	return NUMBER.test(t) ? Number(t.replace(/,/g, "")) : null;
}
const notNumber = computed(() => text.value.trim() !== "" && parse(text.value) == null);
useUnusable(unusable, notNumber, text);
/* Marked at once when it can never be a number, otherwise once the person leaves the field. */
const unparsable = computed(() => notNumber.value && !(focused.value && ON_ITS_WAY.test(text.value.trim())));
/* Out of range, judged once the person leaves the field ("1" on the way to "12" may sit below min),
 * or at once above a non-negative max, which more digits can never bring back. */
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
const isInvalid = computed(() => props.invalid || !!props.error || unparsable.value || outOfRange.value);

const decimals = computed(() => (String(props.step).split(".")[1] ?? "").length);
const inputMode = computed(() => (decimals.value > 0 ? "decimal" : "numeric"));
function round(n: number) {
	return Number(n.toFixed(decimals.value));
}
/** Touch keypad: the numeric pad has no decimal point, so a fractional step needs `decimal`. */

function onInput(e: Event) {
	const box = e.target as HTMLInputElement;
	const typed = box.value;
	left = false;
	// Typed on after a press outside that left the focus here.
	if (box.matches(":focus")) focused.value = true;
	const v = parse(typed);
	taking = true;
	// The parent hears of bad text before the model is cleared, and of a new figure before "usable
	// again", so it never believes that the shown text is the value it holds when it is not.
	if (v == null) text.value = typed;
	// Unparsable text clears the model rather than leaving the last valid number behind it.
	model.value = v;
	text.value = typed;
	nextTick(() => (taking = false));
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
	offer(next);
	text.value = String(next);
}

// Typing is left alone mid-entry ("1" on the way to "12" may sit below min). With `clamp`, the
// bound applies once the person leaves the field; otherwise the figure stays and is flagged.
function leave() {
	if (left) return;
	left = true;
	focused.value = false;
	const next = props.clamp && model.value != null ? clamp(model.value) : model.value;
	if (next === model.value) {
		// The last keystroke's parent may not have had its tick yet.
		nextTick(showModel);
		return;
	}
	offer(next);
	text.value = String(next);
}
const outsidePress = useCommitOnPress(leave);
const numberText = computed(() =>
	decimals.value > 0 ? "Enter a number, with a point for decimals: 4.5." : "Enter a number, as in 12.",
);
const ownError = outsidePress.steady(() => {
	if (unparsable.value) return props.unusableError || numberText.value;
	return outOfRange.value ? rangeText.value : undefined;
});
/* The caller's own error wins; otherwise the field's takes the hint's line. */
const shownError = computed(() => props.error || ownError.value);
function onFocus(e: FocusEvent) {
	focused.value = true;
	outsidePress.start(e);
}
function onBlur() {
	outsidePress.stop();
	leave();
	left = false;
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

defineExpose({ reset });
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
				@focus="onFocus"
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
			@focus="onFocus"
			@blur="onBlur"
		/>
	</EcoField>
</template>
