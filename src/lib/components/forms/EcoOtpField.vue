<script setup lang="ts">
/**
 * OtpField — a one-time code, one box per digit, so a person sees how long the code is before
 * typing. Typing advances, Backspace goes back, a paste fills every box. A wrong code is wrong as
 * a whole: the group turns `is-invalid`. Say where the code went in the hint, masked.
 */
import { computed, ref } from "vue";
import EcoField from "./EcoField.vue";
import { useEcoId } from "../../composables/useEcoId";

defineOptions({ name: "EcoOtpField" });

const props = withDefaults(
	defineProps<{
		label?: string;
		required?: boolean;
		hint?: string;
		error?: string;
		invalid?: boolean;
		first?: boolean;
		disabled?: boolean;
		/** Number of digits: 4, 5 or 6. */
		length?: 4 | 5 | 6;
		/** Smaller boxes (`otp--sm`). */
		size?: "md" | "sm";
		/** Put a separator (`otp__sep`) after this many digits, e.g. 2 for "42 891". */
		groupAfter?: number;
		/** Accessible name of the group when there is no label. */
		groupLabel?: string;
	}>(),
	{ length: 6, size: "md", groupLabel: "Verification code" },
);

const emit = defineEmits<{ complete: [code: string] }>();

const model = defineModel<string>({ default: "" });

const autoId = useEcoId("otp");
const describedId = `${autoId}-d`;
const labelId = `${autoId}-l`;
const boxes = ref<HTMLInputElement[]>([]);
const isInvalid = computed(() => props.invalid || !!props.error);

const digits = computed(() =>
	Array.from({ length: props.length }, (_, i) => (/\d/.test(model.value[i] ?? "") ? model.value[i] : "")),
);

function setDigits(next: string[]) {
	// Keep the value contiguous: digits after the first gap are dropped.
	const gap = next.findIndex((d) => !d);
	const code = (gap < 0 ? next : next.slice(0, gap)).join("");
	model.value = code;
	if (code.length === props.length) emit("complete", code);
}

function focusBox(i: number) {
	const el = boxes.value[Math.max(0, Math.min(props.length - 1, i))];
	el?.focus();
	el?.select();
}

function fill(from: number, text: string) {
	const incoming = text.replace(/\D/g, "").split("");
	if (!incoming.length) return;
	const next = [...digits.value];
	// Fill from the first empty box at or before `from`, so a code never has holes.
	const firstEmpty = next.findIndex((d) => !d);
	let i = firstEmpty < 0 ? from : Math.min(from, firstEmpty);
	for (const d of incoming) {
		if (i >= props.length) break;
		next[i++] = d;
	}
	setDigits(next);
	focusBox(i);
}

function onInput(i: number, e: Event) {
	const el = e.target as HTMLInputElement;
	const v = el.value;
	el.value = digits.value[i]; // re-render from the model
	if (!/\d/.test(v)) return;
	fill(i, v);
}

function onPaste(i: number, e: ClipboardEvent) {
	e.preventDefault();
	fill(i, e.clipboardData?.getData("text") ?? "");
}

function onKey(i: number, e: KeyboardEvent) {
	if (e.key === "Backspace") {
		e.preventDefault();
		const next = [...digits.value];
		if (next[i]) {
			next[i] = "";
			setDigits(next.map((d, j) => (j > i ? "" : d)));
			focusBox(i);
		} else if (i > 0) {
			next[i - 1] = "";
			setDigits(next);
			focusBox(i - 1);
		}
	} else if (e.key === "ArrowLeft") {
		e.preventDefault();
		focusBox(i - 1);
	} else if (e.key === "ArrowRight") {
		e.preventDefault();
		focusBox(Math.min(i + 1, model.value.length));
	} else if (/^\d$/.test(e.key) && digits.value[i]) {
		// Overwrite a filled box and advance.
		e.preventDefault();
		const next = [...digits.value];
		next[i] = e.key;
		setDigits(next);
		focusBox(i + 1);
	}
}

defineExpose({ focus: () => focusBox(model.value.length) });
</script>

<template>
	<EcoField
		:label="label"
		:label-id="labelId"
		:required="required"
		:hint="hint"
		:error="error"
		:first="first"
		:described-id="describedId"
	>
		<template v-if="$slots.label" #label><slot name="label" /></template>
		<div
			class="otp"
			:class="{ 'otp--sm': size === 'sm', 'is-invalid': isInvalid }"
			role="group"
			:aria-label="label || $slots.label ? undefined : groupLabel"
			:aria-labelledby="label || $slots.label ? labelId : undefined"
			:aria-describedby="error || hint ? describedId : undefined"
		>
			<template v-for="(d, i) in digits" :key="i">
				<span v-if="groupAfter && i === groupAfter" class="otp__sep" aria-hidden="true"></span>
				<input
					:ref="(el) => { if (el) boxes[i] = el as HTMLInputElement; }"
					class="otp__d"
					:class="{ 'is-filled': !!d }"
					type="text"
					inputmode="numeric"
					autocomplete="one-time-code"
					maxlength="1"
					:value="d"
					:aria-label="`Digit ${i + 1}`"
					:aria-invalid="isInvalid ? 'true' : undefined"
					:disabled="disabled"
					@input="onInput(i, $event)"
					@paste="onPaste(i, $event)"
					@keydown="onKey(i, $event)"
					@focus="($event.target as HTMLInputElement).select()"
				/>
			</template>
		</div>
	</EcoField>
</template>
