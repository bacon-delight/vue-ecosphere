<script setup lang="ts" generic="V extends string | number">
/**
 * Select — a single choice from a short list: the `selbtn` combobox opens a `menu--select`
 * listbox under it. Arrow keys move the highlight, Enter chooses, Escape closes, typing jumps.
 * A disabled option stays in the list with a `hint` saying why. While nothing is chosen the
 * placeholder says what to choose ("Choose a region"), not "Select…".
 *
 * Past about twenty options, or when they come from a server, make it `searchable`: the open
 * list gets a `menu__find` box that takes focus and filters as you type. For server-side search
 * set `:filter="false"`, answer `search` by replacing `options`, and show `loading` meanwhile.
 * `clearable` adds a × while a value is chosen; use it only where "nothing" is a valid answer.
 */
import { computed, nextTick, ref, shallowRef, useSlots, watch } from "vue";
import EcoField from "./EcoField.vue";
import { useEcoId } from "../../composables/useEcoId";
import { usePopover, scrollIntoList } from "./usePopover";
import type { EcoOption } from "../../types";
import type { EcoSelectFilter } from "./types";

defineOptions({ name: "EcoSelect" });

const props = withDefaults(
	defineProps<{
		options: EcoOption<V>[];
		label?: string;
		required?: boolean;
		hint?: string;
		error?: string;
		invalid?: boolean;
		first?: boolean;
		disabled?: boolean;
		placeholder?: string;
		/** `sm` (32px) for toolbars and table headers; keep `md` inside forms. */
		size?: "md" | "sm";
		/** Id of an external label, when there is no `label` (e.g. a caption in a toolbar). */
		labelledby?: string;
		id?: string;
		/**
		 * A search box (`menu__find`) at the top of the open list. It takes focus when the list
		 * opens and filters as you type; the query resets when the list closes.
		 */
		searchable?: boolean;
		/** Placeholder of the search box. */
		searchPlaceholder?: string;
		/**
		 * How a `searchable` list filters: `true` keeps options whose `label` or `hint` contains
		 * the query (case-insensitive), `false` keeps `options` as given (the parent filters on
		 * `search`, for server-side search), or a function `(option, query) => boolean`.
		 */
		filter?: boolean | EcoSelectFilter<V>;
		/**
		 * A × inside the trigger while a value is chosen. It, and Delete or Backspace on the closed
		 * trigger, set the model to `null` and emit `clear`. Leave it off a required choice.
		 */
		clearable?: boolean;
		/** Accessible name of the × button. */
		clearLabel?: string;
		/** The open list shows `loadingText` in a status row instead of the options, and the listbox is `aria-busy`. */
		loading?: boolean;
		/** Text of the status row while `loading`. */
		loadingText?: string;
		/** Shown in the open list when there is nothing to choose. Defaults to "No matches" while a query is typed, "No options" otherwise. */
		emptyText?: string;
	}>(),
	{
		size: "md",
		placeholder: "Choose an option",
		searchPlaceholder: "Search",
		filter: true,
		clearLabel: "Clear",
		loadingText: "Loading options…",
	},
);

const model = defineModel<V | null>({ default: null });
const open = defineModel<boolean>("open", { default: false });

const emit = defineEmits<{
	/** The search box's query as it is typed; `""` when the list closes and the query resets. */
	search: [query: string];
	/** The value was cleared with the × or Delete/Backspace. */
	clear: [];
}>();

const autoId = useEcoId("sel");
const triggerId = computed(() => props.id ?? autoId);
const labelId = `${autoId}-l`;
const valueId = `${autoId}-v`;
const listId = `${autoId}-list`;
const describedId = `${autoId}-d`;
const optId = (i: number) => `${autoId}-o${i}`;

const root = ref<HTMLElement | null>(null);
const trigger = ref<HTMLButtonElement | null>(null);
const list = ref<HTMLElement | null>(null);
const findInput = ref<HTMLInputElement | null>(null);
const { close } = usePopover(open, root, trigger);

const hi = ref(-1);
const query = ref("");

function matches(o: EcoOption<V>, q: string) {
	const needle = q.toLocaleLowerCase();
	return o.label.toLocaleLowerCase().includes(needle) || !!o.hint?.toLocaleLowerCase().includes(needle);
}

/** What the list shows: nothing while loading, otherwise the options the query keeps. */
const view = computed<EcoOption<V>[]>(() => {
	if (props.loading) return [];
	const q = query.value.trim();
	if (!props.searchable || !q || props.filter === false) return props.options;
	const keep = typeof props.filter === "function" ? props.filter : matches;
	return props.options.filter((o) => keep(o, q));
});

// The chosen option is remembered, so the trigger keeps its label while a server-side search
// replaces `options` with results that leave it out.
const remembered = shallowRef<EcoOption<V>>();
const selected = computed(() => {
	if (model.value == null) return undefined;
	const o = props.options.find((x) => x.value === model.value);
	return o ?? (remembered.value?.value === model.value ? remembered.value : undefined);
});
watch(selected, (o) => o && (remembered.value = o), { immediate: true });

const selectedIndex = computed(() => view.value.findIndex((o) => o.value === model.value));
const isInvalid = computed(() => props.invalid || !!props.error);
const slots = useSlots();
/** A visible label: the `label` prop or a `#label` slot. */
const hasLabel = computed(() => !!(props.label || slots.label));
/** Without one, the root is a plain `<div>`; the same element becomes the field when one appears. */
const hasField = computed(() => !!(hasLabel.value || props.hint || props.error));
const listLabelledby = computed(() => (hasLabel.value ? labelId : props.labelledby));
/* The searchable trigger is a plain button, so its name has to hold what it shows: the label and
   the value, or the label and the placeholder while nothing is chosen. */
const labelledby = computed(() => {
	const showsValue = selected.value || (props.searchable && listLabelledby.value);
	return [listLabelledby.value, showsValue ? valueId : undefined].filter(Boolean).join(" ") || undefined;
});
const canClear = computed(() => props.clearable && !props.disabled && model.value != null);
const status = computed(() => {
	if (!open.value) return "";
	if (props.loading) return props.loadingText;
	if (view.value.length) return "";
	return props.emptyText ?? (query.value.trim() ? "No matches" : "No options");
});

const enabled = (i: number) => !!view.value[i] && !view.value[i].disabled;

function move(from: number, dir: 1 | -1) {
	const n = view.value.length;
	for (let k = 1; k <= n; k++) {
		const i = from + dir * k;
		if (i < 0 || i >= n) break;
		if (enabled(i)) return i;
	}
	return from;
}
const firstIdx = () => move(-1, 1);
const lastIdx = () => move(view.value.length, -1);
const initialIdx = () => (selectedIndex.value >= 0 && enabled(selectedIndex.value) ? selectedIndex.value : firstIdx());

watch(hi, (i) => nextTick(() => scrollIntoList(list.value?.children[i])));
// A new query, new options or the end of loading: highlight the first match (or the chosen one).
watch(view, () => {
	if (open.value) hi.value = query.value.trim() ? firstIdx() : initialIdx();
});
watch(open, (isOpen) => {
	if (isOpen && props.searchable) nextTick(() => findInput.value?.focus());
	if (!isOpen) query.value = "";
});
watch(query, (q) => emit("search", q));

function show(at?: number) {
	if (props.disabled) return;
	open.value = true;
	hi.value = at ?? initialIdx();
}

function choose(i: number) {
	if (!enabled(i)) return;
	const o = view.value[i];
	remembered.value = o;
	model.value = o.value;
	close();
}

function clear() {
	model.value = null;
	emit("clear");
	close(false);
	trigger.value?.focus();
}

let typed = "";
let typedAt = 0;
function typeAhead(ch: string) {
	const now = Date.now();
	typed = now - typedAt > 600 ? ch : typed + ch;
	typedAt = now;
	const n = view.value.length;
	const start = typed.length === 1 ? hi.value + 1 : hi.value;
	for (let k = 0; k < n; k++) {
		const i = (Math.max(0, start) + k) % n;
		if (enabled(i) && view.value[i].label.toLowerCase().startsWith(typed.toLowerCase())) return i;
	}
	return -1;
}

const isChar = (e: KeyboardEvent) => e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;

/** Keys that work the same from the trigger and the search box while the list is open. */
function navigate(e: KeyboardEvent) {
	const k = e.key;
	if (k === "ArrowDown") {
		e.preventDefault();
		hi.value = move(hi.value, 1);
	} else if (k === "ArrowUp") {
		e.preventDefault();
		hi.value = move(hi.value, -1);
	} else if (k === "Home") {
		e.preventDefault();
		hi.value = firstIdx();
	} else if (k === "End") {
		e.preventDefault();
		hi.value = lastIdx();
	} else if (k === "Escape") {
		e.preventDefault();
		close();
	} else if (k === "Tab") {
		close(false);
	} else {
		return false;
	}
	return true;
}

function onKey(e: KeyboardEvent) {
	if (props.disabled) return;
	const k = e.key;
	if (!open.value) {
		if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " ") {
			e.preventDefault();
			show(k === "ArrowUp" && selectedIndex.value < 0 ? lastIdx() : undefined);
		} else if ((k === "Delete" || k === "Backspace") && canClear.value) {
			e.preventDefault();
			clear();
		} else if (isChar(e) && props.searchable) {
			// Typing on a searchable trigger opens the list with the character already in the box.
			e.preventDefault();
			show();
			query.value = k;
		} else if (isChar(e)) {
			const i = typeAhead(k);
			if (i >= 0) show(i);
		}
		return;
	}
	if (navigate(e)) return;
	if (k === "Enter" || (k === " " && Date.now() - typedAt > 600)) {
		e.preventDefault();
		choose(hi.value);
	} else if (isChar(e)) {
		const i = typeAhead(k);
		if (i >= 0) hi.value = i;
	}
}

function onFindKey(e: KeyboardEvent) {
	if (e.isComposing || navigate(e)) return;
	if (e.key === "Enter") {
		e.preventDefault();
		choose(hi.value);
	}
}

function onClick() {
	if (open.value) close();
	else show();
}
</script>

<template>
	<EcoField
		:bare="!hasField"
		:label="label"
		:required="required"
		:hint="hint"
		:error="error"
		:first="first"
		:label-id="labelId"
		:described-id="describedId"
	>
		<template v-if="$slots.label" #label><slot name="label" /></template>
		<div ref="root" class="select" :class="{ 'has-clear': canClear }">
			<button
				:id="triggerId"
				ref="trigger"
				class="selbtn"
				:class="{ 'selbtn--sm': size === 'sm' }"
				type="button"
				:role="searchable ? undefined : 'combobox'"
				aria-haspopup="listbox"
				:aria-expanded="open ? 'true' : 'false'"
				:aria-controls="listId"
				:aria-labelledby="labelledby"
				:aria-activedescendant="!searchable && open && hi >= 0 ? optId(hi) : undefined"
				:aria-describedby="error || hint ? describedId : undefined"
				:aria-invalid="isInvalid ? 'true' : undefined"
				:data-placeholder="selected ? undefined : ''"
				:disabled="disabled"
				@click="onClick"
				@keydown="onKey"
			>
				<span :id="valueId" class="selbtn__v"
					><slot name="value" :option="selected">{{ selected ? selected.label : placeholder }}</slot></span
				><svg class="selbtn__c" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
			</button>
			<button v-if="canClear" class="select__x" type="button" :aria-label="clearLabel" @click="clear">
				<i class="ri-close-line" aria-hidden="true"></i>
			</button>
			<div class="menu menu--select" :class="{ 'menu--sm': size === 'sm', 'is-open': open }">
				<div v-if="searchable" class="menu__find">
					<i class="ri-search-line" aria-hidden="true"></i>
					<input
						ref="findInput"
						v-model="query"
						type="text"
						role="combobox"
						autocomplete="off"
						spellcheck="false"
						:placeholder="searchPlaceholder"
						:aria-label="listLabelledby ? undefined : searchPlaceholder"
						:aria-labelledby="listLabelledby"
						aria-autocomplete="list"
						:aria-expanded="open ? 'true' : 'false'"
						:aria-controls="listId"
						:aria-activedescendant="open && hi >= 0 ? optId(hi) : undefined"
						@keydown="onFindKey"
					/>
				</div>
				<div
					:id="listId"
					ref="list"
					class="menu__list"
					role="listbox"
					:aria-labelledby="listLabelledby"
					:aria-busy="loading ? 'true' : undefined"
				>
					<div
						v-for="(o, i) in view"
						:id="optId(i)"
						:key="String(o.value)"
						class="menu__opt"
						:class="{ 'is-hi': open && i === hi }"
						role="option"
						:aria-selected="i === selectedIndex ? 'true' : 'false'"
						:aria-disabled="o.disabled ? 'true' : undefined"
						@mousedown.prevent
						@mousemove="enabled(i) && (hi = i)"
						@click="choose(i)"
					>
						<slot name="option" :option="o" :selected="i === selectedIndex">
							<span class="lbl">{{ o.label }}</span>
							<span v-if="o.hint" class="menu__n">{{ o.hint }}</span>
							<span v-else class="menu__dot" aria-hidden="true"></span>
						</slot>
					</div>
				</div>
				<div class="select__status" :class="status ? 'menu__empty' : 'sr'" role="status">{{ status }}</div>
			</div>
		</div>
	</EcoField>
</template>
