<script setup lang="ts">
/**
 * TimePicker — a time field with a clock glyph, and the `timelist` of times that opens from it,
 * banded by `timelist__sec` (Morning, Afternoon, Evening). Offer the times people actually pick
 * (`step`, `start`, `end`) and keep the field typed for anything the list does not hold.
 * Say the timezone in the hint. `v-model` is 24-hour `HH:mm`. A time the parent does not take is
 * not kept in the field: it shows the model again.
 */
import { computed, nextTick, ref, watch } from "vue";
import EcoField from "./EcoField.vue";
import { useEcoId } from "../../composables/useEcoId";
import { useCommitOnPress } from "./useCommitOnPress";
import { useOffer } from "./useOffer";
import { useUnusable } from "./useUnusable";
import { usePopover, scrollIntoList } from "./usePopover";

defineOptions({ name: "EcoTimePicker" });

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
		/** Minutes between options. */
		step?: number;
		/** First option, `HH:mm`. */
		start?: string;
		/** Last option, `HH:mm`. */
		end?: string;
		/** Show "09:30 AM" rather than "09:30". */
		hour12?: boolean;
		/** Error shown while the text is not a time. Defaults to a sentence with an example. */
		unusableError?: string;
	}>(),
	{ step: 30, start: "08:00", end: "18:00", hour12: true },
);

const model = defineModel<string>({ default: "" });
const open = defineModel<boolean>("open", { default: false });
/** True while the field shows text that cannot be used (25:00), so it is not the model's value.
 * Only the field sets it. */
const unusable = defineModel<boolean>("unusable", { default: false });

const autoId = useEcoId("tp");
const inputId = computed(() => props.id ?? autoId);
const describedId = `${autoId}-d`;
const panelId = `${autoId}-list`;

const root = ref<HTMLElement | null>(null);
const input = ref<HTMLInputElement | null>(null);
const list = ref<HTMLElement | null>(null);
const { close } = usePopover(open, root, input);

const pad = (n: number) => String(n).padStart(2, "0");
const toMin = (hhmm: string) => {
	const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm);
	return m ? +m[1] * 60 + +m[2] : NaN;
};
const toHHMM = (min: number) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
function format(hhmm: string) {
	const t = toMin(hhmm);
	if (Number.isNaN(t)) return "";
	if (!props.hour12) return hhmm;
	const h = Math.floor(t / 60);
	return `${pad(h % 12 || 12)}:${pad(t % 60)} ${h < 12 ? "AM" : "PM"}`;
}
function parseTyped(s: string): string | null {
	const m = /^\s*(\d{1,2})(?:[:.](\d{2}))?\s*([ap]\.?m?\.?)?\s*$/i.exec(s);
	if (!m) return null;
	let h = +m[1];
	const min = m[2] ? +m[2] : 0;
	const ap = m[3]?.[0]?.toLowerCase();
	if (min > 59) return null;
	if (ap) {
		if (h < 1 || h > 12) return null;
		h = (h % 12) + (ap === "p" ? 12 : 0);
	} else if (h > 23) return null;
	return toHHMM(h * 60 + min);
}

const sections = computed(() => {
	const out: { title: string; times: string[] }[] = [];
	const a = toMin(props.start);
	const b = toMin(props.end);
	if (Number.isNaN(a) || Number.isNaN(b) || props.step <= 0) return out;
	for (let t = a; t <= b; t += props.step) {
		const title = t < 720 ? "Morning" : t < 1020 ? "Afternoon" : "Evening";
		if (out[out.length - 1]?.title !== title) out.push({ title, times: [] });
		out[out.length - 1].times.push(toHHMM(t));
	}
	return out;
});

const text = ref(format(model.value));
const typedBad = ref(false);
useUnusable(unusable, typedBad, text);
function showModel() {
	text.value = format(model.value);
	typedBad.value = false;
}
watch(model, showModel);
const offer = useOffer(model, showModel);
watch(() => props.hour12, showModel);
watch(
	() => props.disabled,
	(off) => off && showModel(),
);

/** The list is one tab stop: the chosen time, or the first one. The arrow keys move between them. */
const tabStop = computed(() => {
	const all = sections.value.flatMap((s) => s.times);
	return all.includes(model.value) ? model.value : all[0];
});

function options() {
	return Array.from(list.value?.querySelectorAll<HTMLButtonElement>(".timeopt") ?? []);
}

function show() {
	if (props.disabled || open.value) return;
	open.value = true;
	nextTick(() => {
		const all = options();
		const el = all.find((b) => b.classList.contains("on")) ?? all[0];
		scrollIntoList(el);
		el?.focus();
	});
}

function choose(t: string) {
	offer(t);
	close();
}

function onListKey(e: KeyboardEvent) {
	const all = options();
	const i = all.indexOf(document.activeElement as HTMLButtonElement);
	const n = all.length;
	let next = -1;
	if (e.key === "ArrowDown") next = Math.min(n - 1, i + 1);
	else if (e.key === "ArrowUp") next = Math.max(0, i - 1);
	else if (e.key === "Home") next = 0;
	else if (e.key === "End") next = n - 1;
	else if (e.key === "Escape") {
		e.preventDefault();
		close();
		return;
	} else if (e.key === "Tab") {
		close(false);
		return;
	}
	if (next >= 0) {
		e.preventDefault();
		all[next]?.focus();
		scrollIntoList(all[next]);
	}
}

function onInputKey(e: KeyboardEvent) {
	if (e.key === "ArrowDown" && !open.value) {
		e.preventDefault();
		show();
	} else if (e.key === "Escape" && open.value) {
		e.preventDefault();
		close();
	} else if (e.key === "Enter") {
		commitTyped();
	}
}

/** Put right, or emptied: known before the field is left, or a Save that is off takes no press. */
function onInput() {
	if (!text.value.trim() || parseTyped(text.value) != null) typedBad.value = false;
}

function commitTyped() {
	const t = text.value.trim();
	if (t === format(model.value)) {
		typedBad.value = false;
		return;
	}
	const v = t ? parseTyped(t) : "";
	// The new value first, then "usable again". For text put right by typing, `onInput` has said so.
	if (v != null) {
		if (v !== (model.value || "")) offer(v);
		else text.value = format(v);
	}
	typedBad.value = v == null;
}

const outsidePress = useCommitOnPress(commitTyped, root);
function onFocusOut(e: FocusEvent) {
	if (e.target === input.value) {
		outsidePress.stop();
		// `change` does not fire when a script, an autofill or a browser extension set the text.
		commitTyped();
	}
	const to = e.relatedTarget as Node | null;
	if (open.value && to && root.value && !root.value.contains(to)) close(false);
}

const ownError = outsidePress.steady(() =>
	typedBad.value ? props.unusableError || `Enter a time as in ${format("09:30")}.` : undefined,
);
/* The caller's own error wins; otherwise the field's takes the hint's line. */
const shownError = computed(() => props.error || ownError.value);
const isInvalid = computed(() => props.invalid || !!props.error || typedBad.value);

/** Show the model again, over text that was typed for something else. */
defineExpose({ reset: showModel });
</script>

<template>
	<EcoField
		:label="label"
		:required="required"
		:hint="hint"
		:error="shownError"
		:first="first"
		:for="inputId"
		:described-id="describedId"
	>
		<template v-if="$slots.label" #label><slot name="label" /></template>
		<div ref="root" style="position: relative" @focusout="onFocusOut">
			<span class="ifield">
				<i class="ifield__ico ri-time-line" aria-hidden="true"></i>
				<input
					:id="inputId"
					ref="input"
					v-model="text"
					class="input"
					type="text"
					autocomplete="off"
					:placeholder="placeholder"
					:disabled="disabled"
					role="combobox"
					aria-haspopup="dialog"
					:aria-expanded="open ? 'true' : 'false'"
					:aria-controls="panelId"
					:aria-invalid="isInvalid ? 'true' : undefined"
					:aria-describedby="shownError || hint ? describedId : undefined"
					@click="show"
					@focus="outsidePress.start"
					@input="onInput"
					@change="commitTyped"
					@keydown="onInputKey"
				/>
			</span>
			<div class="menu menu--narrow" :class="{ 'is-open': open }" role="dialog" aria-label="Choose a time">
				<div :id="panelId" ref="list" class="timelist" role="listbox" aria-label="Times" @keydown="onListKey">
					<div v-for="(s, si) in sections" :key="s.title" role="group" :aria-labelledby="`${panelId}-s${si}`">
						<p :id="`${panelId}-s${si}`" class="timelist__sec">{{ s.title }}</p>
						<button
							v-for="t in s.times"
							:key="t"
							class="timeopt"
							:class="{ on: t === model }"
							type="button"
							role="option"
							:aria-selected="t === model ? 'true' : 'false'"
							:tabindex="open && t === tabStop ? 0 : -1"
							@click="choose(t)"
						>
							{{ format(t) || t }}<i v-if="t === model" class="ri-check-line" aria-hidden="true"></i>
						</button>
					</div>
				</div>
			</div>
		</div>
	</EcoField>
</template>
