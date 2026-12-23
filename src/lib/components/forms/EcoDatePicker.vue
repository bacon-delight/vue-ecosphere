<script setup lang="ts">
/**
 * DatePicker — a date field with a calendar glyph, and the `cal` month grid that opens from it in
 * the popover layer. A click opens the grid and selects the date in the field, because typing is
 * faster for a known date; the grid, which follows what is typed, is for "a Tuesday near the end of
 * the month". ArrowDown moves into it. Write the format as the hint (`DD/MM/YYYY`).
 * `is-today` rings today, `is-sel` fills the chosen day; days outside `min`/`max` are disabled.
 * `v-model` is an ISO date string, `YYYY-MM-DD`. A date the parent does not take is not kept in
 * the field: it shows the model again.
 */
import { computed, nextTick, ref, watch } from "vue";
import EcoField from "./EcoField.vue";
import { useEcoId } from "../../composables/useEcoId";
import { useCommitOnPress } from "./useCommitOnPress";
import { useOffer } from "./useOffer";
import { useUnusable } from "./useUnusable";
import { usePopover } from "./usePopover";

defineOptions({ name: "EcoDatePicker" });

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
		/** Earliest pickable date, ISO. */
		min?: string;
		/** Latest pickable date, ISO. */
		max?: string;
		/** Locale for the month name and day labels. */
		locale?: string;
		/** Override today (ISO), e.g. for a fixed demo. */
		today?: string;
		todayLabel?: string;
		applyLabel?: string;
		/** Error shown while the typed date is outside `min`/`max`. Defaults to a sentence naming the range. */
		rangeError?: string;
		/** Error shown while the text is not a date. Defaults to a sentence with an example. */
		unusableError?: string;
	}>(),
	{ locale: "en-GB", todayLabel: "Today", applyLabel: "Apply" },
);

const model = defineModel<string>({ default: "" });
const open = defineModel<boolean>("open", { default: false });
/** True while the field shows text that cannot be used (31/02, or a date outside `min`/`max`), so it
 * is not the model's value. Only the field sets it. */
const unusable = defineModel<boolean>("unusable", { default: false });

const autoId = useEcoId("dp");
const inputId = computed(() => props.id ?? autoId);
const describedId = `${autoId}-d`;
const dialogId = `${autoId}-cal`;

const root = ref<HTMLElement | null>(null);
const input = ref<HTMLInputElement | null>(null);
const grid = ref<HTMLElement | null>(null);
const { close } = usePopover(open, root, input);

// ── date helpers (local calendar dates, no time zone drift) ──
const pad = (n: number) => String(n).padStart(2, "0");
const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function fromISO(s?: string | null): Date | null {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? "");
	if (!m) return null;
	const d = new Date(+m[1], +m[2] - 1, +m[3]);
	return d.getMonth() === +m[2] - 1 ? d : null;
}
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const display = (iso: string) => {
	const d = fromISO(iso);
	return d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : "";
};
function parseTyped(s: string): string | null {
	const m = /^\s*(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\s*$/.exec(s);
	if (!m) return null;
	const d = new Date(+m[3], +m[2] - 1, +m[1]);
	return d.getMonth() === +m[2] - 1 && d.getDate() === +m[1] ? toISO(d) : null;
}
const outOfRange = (iso: string) => (!!props.min && iso < props.min) || (!!props.max && iso > props.max);

const todayISO = computed(() => props.today ?? toISO(new Date()));

// ── state ──
const text = ref(display(model.value));
const typedBad = ref(false);
/* Why it is bad: a date, but outside `min`/`max`. */
const typedOut = ref(false);
useUnusable(unusable, typedBad, text);
function showModel() {
	text.value = display(model.value);
	typedBad.value = false;
}
const offer = useOffer(model, showModel);
/* One watcher, so that a new value arriving with new limits wins over text typed for the old ones.
 * Otherwise a typed date refused for its range is judged again: allowed now, it is offered. While
 * the person is in the box, or has emptied it, that waits until they leave it, as always. */
watch([model, () => props.min, () => props.max], ([v], [old]) => {
	if (v !== old) showModel();
	else if (typedBad.value && !props.disabled && text.value.trim() && !input.value?.matches(":focus")) commitTyped();
});
watch(
	() => props.disabled,
	(off) => off && showModel(),
);

const pending = ref<string>("");
const focused = ref<string>("");
const view = ref<{ y: number; m: number }>({ y: 2000, m: 0 });

const monthLabel = computed(() =>
	new Date(view.value.y, view.value.m, 1).toLocaleDateString(props.locale, { month: "long", year: "numeric" }),
);
const weekdays = computed(() =>
	Array.from({ length: 7 }, (_, i) =>
		new Date(2024, 0, 1 + i).toLocaleDateString(props.locale, { weekday: "narrow" }),
	),
);
const days = computed(() => {
	const first = new Date(view.value.y, view.value.m, 1);
	const start = addDays(first, -((first.getDay() + 6) % 7));
	return Array.from({ length: 42 }, (_, i) => {
		const d = addDays(start, i);
		const iso = toISO(d);
		return {
			iso,
			n: d.getDate(),
			out: d.getMonth() !== view.value.m,
			label: d.toLocaleDateString(props.locale, { day: "numeric", month: "long", year: "numeric" }),
			disabled: outOfRange(iso),
		};
	});
});

function setView(iso: string) {
	const d = fromISO(iso)!;
	view.value = { y: d.getFullYear(), m: d.getMonth() };
}

function focusDay() {
	nextTick(() => grid.value?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus());
}

/** Set the panel up on the chosen date (or today), inside `min`/`max`. */
function prepare() {
	pending.value = model.value && fromISO(model.value) ? model.value : "";
	let start = pending.value || todayISO.value;
	if (props.min && start < props.min) start = props.min;
	if (props.max && start > props.max) start = props.max;
	focused.value = start;
	setView(start);
}

/** Open the panel. Focus stays in the field, so a date can be typed straight away. */
function show() {
	if (props.disabled || open.value) return;
	prepare();
	followTyped();
	open.value = true;
}

/** The click that opens the panel selects the date in the field, so typing replaces it. A second
 * click puts the caret where it lands. */
function onInputClick() {
	if (open.value) return;
	show();
	input.value?.select();
}

/** Show a complete typed date in the open panel, so that Apply never puts the old one back. */
function followTyped() {
	const iso = parseTyped(text.value);
	const usable = !!iso && !outOfRange(iso);
	// Put right, or emptied: known before the field is left, or a Save that is off takes no press.
	if (usable || !text.value.trim()) typedBad.value = false;
	if (usable) {
		pending.value = focused.value = iso;
		setView(iso);
	}
}

// Opened from outside (`v-model:open`) rather than through `show`: set the panel up the same way,
// so it never shows its placeholder month or moves from an empty focused date.
watch(
	open,
	(isOpen) => {
		if (!isOpen) {
			focused.value = "";
			return;
		}
		if (!focused.value) {
			prepare();
			focusDay();
		}
	},
	{ immediate: true },
);

function pick(iso: string) {
	if (outOfRange(iso)) return;
	pending.value = iso;
	focused.value = iso;
	if (fromISO(iso)!.getMonth() !== view.value.m) setView(iso);
}

function shiftMonth(n: number) {
	const d = new Date(view.value.y, view.value.m + n, 1);
	view.value = { y: d.getFullYear(), m: d.getMonth() };
	const f = fromISO(focused.value)!;
	const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
	focused.value = toISO(new Date(d.getFullYear(), d.getMonth(), Math.min(f.getDate(), last)));
}

function goToday() {
	pick(todayISO.value);
	setView(todayISO.value);
	focusDay();
}

function apply() {
	if (pending.value) offer(pending.value);
	close();
}

function moveFocus(iso: string) {
	if (props.min && iso < props.min) iso = props.min;
	if (props.max && iso > props.max) iso = props.max;
	focused.value = iso;
	const d = fromISO(iso)!;
	if (d.getMonth() !== view.value.m || d.getFullYear() !== view.value.y) setView(iso);
	focusDay();
}

function onGridKey(e: KeyboardEvent) {
	const f = fromISO(focused.value);
	if (!f) return;
	const wd = (f.getDay() + 6) % 7;
	const map: Record<string, () => Date> = {
		ArrowLeft: () => addDays(f, -1),
		ArrowRight: () => addDays(f, 1),
		ArrowUp: () => addDays(f, -7),
		ArrowDown: () => addDays(f, 7),
		Home: () => addDays(f, -wd),
		End: () => addDays(f, 6 - wd),
		PageUp: () => new Date(f.getFullYear() - (e.shiftKey ? 1 : 0), f.getMonth() - (e.shiftKey ? 0 : 1), f.getDate()),
		PageDown: () => new Date(f.getFullYear() + (e.shiftKey ? 1 : 0), f.getMonth() + (e.shiftKey ? 0 : 1), f.getDate()),
	};
	if (map[e.key]) {
		e.preventDefault();
		moveFocus(toISO(map[e.key]()));
	}
}

function onPanelKey(e: KeyboardEvent) {
	if (e.key === "Escape") {
		e.preventDefault();
		close();
	}
}

function onInputKey(e: KeyboardEvent) {
	if (e.key === "ArrowDown") {
		e.preventDefault();
		show();
		focusDay();
	} else if (e.key === "Escape" && open.value) {
		e.preventDefault();
		close();
	} else if (e.key === "Enter") {
		commitTyped();
		if (open.value && !typedBad.value) close();
	}
}

function commitTyped() {
	const t = text.value.trim();
	if (t === display(model.value)) {
		typedBad.value = false;
		return;
	}
	const iso = t ? parseTyped(t) : "";
	typedOut.value = !!iso && outOfRange(iso);
	const bad = iso == null || typedOut.value;
	// The new value first, then "usable again". For text put right by typing, `followTyped` has said so.
	if (!bad && iso !== (model.value || "")) offer(iso);
	typedBad.value = bad;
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

const rangeText = computed(() => {
	const from = display(props.min ?? "");
	const to = display(props.max ?? "");
	if (from && to) return `Enter a date from ${from} to ${to}.`;
	if (from) return `Enter a date on or after ${from}.`;
	return to && `Enter a date on or before ${to}.`; // empty when the range went while the person is in the box
});
const ownError = outsidePress.steady(() => {
	if (!typedBad.value) return undefined;
	if (typedOut.value && rangeText.value) return props.rangeError || rangeText.value;
	return props.unusableError || `Enter a date as in ${display("2026-12-31")}.`;
});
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
				<i class="ifield__ico ri-calendar-line" aria-hidden="true"></i>
				<input
					:id="inputId"
					ref="input"
					v-model="text"
					class="input"
					type="text"
					inputmode="numeric"
					autocomplete="off"
					:placeholder="placeholder"
					:disabled="disabled"
					role="combobox"
					aria-haspopup="dialog"
					:aria-expanded="open ? 'true' : 'false'"
					:aria-controls="dialogId"
					:aria-invalid="isInvalid ? 'true' : undefined"
					:aria-describedby="shownError || hint ? describedId : undefined"
					@click="onInputClick"
					@input="followTyped"
					@focus="outsidePress.start"
					@change="commitTyped"
					@keydown="onInputKey"
				/>
			</span>
			<div
				:id="dialogId"
				class="menu"
				:class="{ 'is-open': open }"
				role="dialog"
				aria-label="Choose a date"
				@keydown="onPanelKey"
			>
				<div v-if="open" class="cal">
					<div class="cal__head">
						<button class="iconbtn iconbtn--sm" type="button" aria-label="Previous month" @click="shiftMonth(-1)">
							<i class="ri-arrow-left-s-line" aria-hidden="true"></i>
						</button>
						<span class="cal__m" aria-live="polite">{{ monthLabel }}</span>
						<button class="iconbtn iconbtn--sm" type="button" aria-label="Next month" @click="shiftMonth(1)">
							<i class="ri-arrow-right-s-line" aria-hidden="true"></i>
						</button>
					</div>
					<div ref="grid" class="cal__grid" @keydown="onGridKey">
						<span v-for="(w, i) in weekdays" :key="'w' + i" class="cal__dow" aria-hidden="true">{{ w }}</span>
						<button
							v-for="d in days"
							:key="d.iso"
							class="cal__d"
							:class="{ 'is-out': d.out, 'is-today': d.iso === todayISO, 'is-sel': d.iso === pending }"
							type="button"
							:tabindex="d.iso === focused ? 0 : -1"
							:aria-label="d.label"
							:aria-current="d.iso === todayISO ? 'date' : undefined"
							:aria-pressed="d.iso === pending ? 'true' : undefined"
							:disabled="d.disabled"
							@click="pick(d.iso)"
						>
							{{ d.n }}
						</button>
					</div>
					<div class="cal__foot">
						<button class="link link--ul" type="button" :disabled="outOfRange(todayISO)" @click="goToday">
							{{ todayLabel }}
						</button>
						<button class="btn btn--primary btn--sm" type="button" :disabled="!pending" @click="apply">
							{{ applyLabel }}
						</button>
					</div>
				</div>
			</div>
		</div>
	</EcoField>
</template>
