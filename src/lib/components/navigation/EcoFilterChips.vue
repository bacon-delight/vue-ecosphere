<script setup lang="ts">
/**
 * FilterChips — one chip per filterable column, each opening its own menu: a checklist of
 * options, a minimum and maximum, or one exact value. An idle chip is the column name and a
 * chevron; once it has a value it shows the column, the first value (cut to 15 characters),
 * "+N" for the rest and a × that clears it. Keep the chips in the table's column order;
 * "Clear filters" shows only while something is filtered.
 */
import { computed, nextTick, reactive, ref } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import { focusables, moveFocus, useOutsideClick, useOpeningPress, useViewportFit } from "../feedback/overlay";
import type { EcoFilter, EcoFilterRange, EcoFilterValue, EcoFilterValues } from "./types";

defineOptions({ name: "EcoFilterChips" });

const props = withDefaults(
	defineProps<{
		filters: EcoFilter[];
		/** Accessible name of the row ("Filter requests"). */
		label?: string;
		clearAllLabel?: string;
	}>(),
	{ label: "Filters", clearAllLabel: "Clear filters" },
);

/** Current values, keyed by filter key. */
const model = defineModel<EcoFilterValues>({ default: () => ({}) });
const emit = defineEmits<{ change: [key: string, value: EcoFilterValue | undefined] }>();

const uid = useEcoId("fil");
const root = ref<HTMLElement | null>(null);
const openKey = ref<string | null>(null);
const isOpen = computed({
	get: () => openKey.value !== null,
	set: (v: boolean) => {
		if (!v) openKey.value = null;
	},
});

/* Per-menu working state. */
const search = reactive<Record<string, string>>({});
const draftOptions = reactive<Record<string, (string | number)[]>>({});
const draftRange = reactive<Record<string, { min: string; max: string }>>({});
const draftExact = reactive<Record<string, string>>({});

const kindOf = (f: EcoFilter) => f.kind ?? "options";
const nounOf = (f: EcoFilter) => f.noun ?? `${f.label.toLowerCase()}s`;

function optionValues(f: EcoFilter): (string | number)[] {
	const v = model.value[f.key];
	return Array.isArray(v) ? v : [];
}
function rangeValue(f: EcoFilter): EcoFilterRange {
	const v = model.value[f.key];
	return v && typeof v === "object" && !Array.isArray(v) ? v : {};
}
function exactValue(f: EcoFilter): string {
	const v = model.value[f.key];
	return typeof v === "string" ? v : "";
}

const has = (n: number | null | undefined) => n != null && Number.isFinite(n);

function isActive(f: EcoFilter): boolean {
	const k = kindOf(f);
	if (k === "options") return optionValues(f).length > 0;
	if (k === "range") {
		const r = rangeValue(f);
		return has(r.min) || has(r.max);
	}
	return exactValue(f) !== "";
}

const cut = (s: string) => (s.length > 15 ? `${s.slice(0, 15)}…` : s);
const num = (n: number) => n.toLocaleString("en-US");

function summary(f: EcoFilter): { v: string; n: number } {
	const k = kindOf(f);
	if (k === "options") {
		const vals = optionValues(f);
		const first = f.options?.find((o) => o.value === vals[0])?.label ?? String(vals[0] ?? "");
		return { v: cut(first), n: Math.max(0, vals.length - 1) };
	}
	if (k === "range") {
		const { min, max } = rangeValue(f);
		if (has(min) && has(max)) return { v: `${num(min!)}–${num(max!)}`, n: 0 };
		if (has(min)) return { v: `≥ ${num(min!)}`, n: 0 };
		return { v: `≤ ${num(max!)}`, n: 0 };
	}
	return { v: cut(exactValue(f)), n: 0 };
}

const anyActive = computed(() => props.filters.some(isActive));

function set(key: string, value: EcoFilterValue | undefined) {
	const next = { ...model.value };
	if (value === undefined) delete next[key];
	else next[key] = value;
	model.value = next;
	emit("change", key, value);
}

function clear(f: EcoFilter) {
	set(f.key, undefined);
	if (openKey.value === f.key) syncDraft(f);
}
function clearAll() {
	const next = { ...model.value };
	const cleared = props.filters.filter((f) => f.key in next);
	for (const f of props.filters) delete next[f.key];
	model.value = next;
	openKey.value = null;
	// Each filter that was set reports its clearing, as clearing it on its own does.
	for (const f of cleared) emit("change", f.key, undefined);
}

function syncDraft(f: EcoFilter) {
	const k = kindOf(f);
	if (k === "options") draftOptions[f.key] = [...optionValues(f)];
	else if (k === "range") {
		const r = rangeValue(f);
		draftRange[f.key] = { min: has(r.min) ? String(r.min) : "", max: has(r.max) ? String(r.max) : "" };
	} else draftExact[f.key] = exactValue(f);
}

const menuId = (f: EcoFilter) => `${uid}-${f.key}`;
const labelBtn = (key: string) => root.value?.querySelector<HTMLElement>(`[aria-controls="${uid}-${key}"]`) ?? null;

function toggle(f: EcoFilter) {
	if (openKey.value === f.key) {
		close();
		return;
	}
	syncDraft(f);
	search[f.key] = "";
	openKey.value = f.key;
	nextTick(() => {
		const menu = document.getElementById(menuId(f));
		if (!menu) return;
		const first = menu.querySelector<HTMLElement>("input") ?? focusables(menu)[0];
		first?.focus();
	});
}

function close(restore = true) {
	const key = openKey.value;
	openKey.value = null;
	if (restore && key) labelBtn(key)?.focus();
}

useOutsideClick(isOpen, root, () => close(false));
/* Keyed on the open chip, so moving from one chip's menu to the next fits the new one. */
useViewportFit(openKey, root);
useOpeningPress(openKey, root);

/* Options */
function visibleOptions(f: EcoFilter) {
	const q = (search[f.key] ?? "").trim().toLowerCase();
	const opts = f.options ?? [];
	return q ? opts.filter((o) => o.label.toLowerCase().includes(q)) : opts;
}
function chosen(f: EcoFilter): (string | number)[] {
	return f.apply ? (draftOptions[f.key] ?? []) : optionValues(f);
}
function toggleOption(f: EcoFilter, value: string | number) {
	const cur = chosen(f);
	const next = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
	if (f.apply) draftOptions[f.key] = next;
	else set(f.key, next.length ? next : undefined);
}
function clearOptions(f: EcoFilter) {
	if (f.apply) draftOptions[f.key] = [];
	else set(f.key, undefined);
}
function applyOptions(f: EcoFilter) {
	const next = draftOptions[f.key] ?? [];
	set(f.key, next.length ? next : undefined);
	close();
}

/* Range */
/* The range inputs are `type="number"`, so `v-model` hands back a number once something is typed
   (and "" when emptied): accept either. */
const parse = (s: string | number | null | undefined) => (s == null || String(s).trim() === "" ? null : Number(s));
function rangeInvalid(f: EcoFilter) {
	const d = draftRange[f.key];
	if (!d) return false;
	const lo = parse(d.min);
	const hi = parse(d.max);
	return lo != null && hi != null && lo > hi;
}
function applyRange(f: EcoFilter) {
	if (rangeInvalid(f)) return;
	const d = draftRange[f.key];
	const min = parse(d.min);
	const max = parse(d.max);
	set(f.key, min == null && max == null ? undefined : { min, max });
	close();
}
function clearRange(f: EcoFilter) {
	draftRange[f.key] = { min: "", max: "" };
	set(f.key, undefined);
}

/* Exact */
function applyExact(f: EcoFilter) {
	const v = (draftExact[f.key] ?? "").trim();
	set(f.key, v === "" ? undefined : v);
	close();
}
function clearExact(f: EcoFilter) {
	draftExact[f.key] = "";
	set(f.key, undefined);
}

function onMenuKeydown(e: KeyboardEvent) {
	if (e.key === "Escape") {
		e.preventDefault();
		e.stopPropagation();
		close();
		return;
	}
	const menu = e.currentTarget as HTMLElement;
	if (!menu.classList.contains("menu--form") && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
		const opts = Array.from(menu.querySelectorAll<HTMLElement>(".menu__opt"));
		if (moveFocus(opts, e.key)) e.preventDefault();
	}
}
</script>

<template>
	<div ref="root" class="filters" role="group" :aria-label="label">
		<div v-for="f in filters" :key="f.key" class="fil">
			<span class="chip" :class="{ 'is-on': isActive(f) }">
				<button v-if="isActive(f)" class="chip__x" type="button" :aria-label="`Clear ${f.label}`" @click="clear(f)">
					<i class="ri-close-line" aria-hidden="true"></i>
				</button>
				<button
					class="chip__lbl"
					type="button"
					:aria-haspopup="kindOf(f) === 'options' ? 'menu' : 'dialog'"
					:aria-expanded="openKey === f.key ? 'true' : 'false'"
					:aria-controls="menuId(f)"
					@click="toggle(f)"
				>
					<template v-if="isActive(f)">
						<span class="chip__k">{{ f.label }}</span><span class="chip__v">{{ summary(f).v }}</span><span v-if="summary(f).n" class="chip__n">+{{ summary(f).n }}</span>
					</template>
					<span v-else>{{ f.label }}</span>
					<i class="ri-arrow-down-s-line" aria-hidden="true"></i>
				</button>
			</span>

			<!-- Options -->
			<div
				v-if="kindOf(f) === 'options'"
				:id="menuId(f)"
				class="menu"
				:class="{ 'is-open': openKey === f.key }"
				role="menu"
				:aria-label="f.label"
				@keydown="onMenuKeydown"
			>
				<template v-if="openKey === f.key">
					<div v-if="(f.options?.length ?? 0) > 10" class="menu__find">
						<i class="ri-search-line" aria-hidden="true"></i>
						<input v-model="search[f.key]" type="text" :placeholder="`Search ${nounOf(f)}…`" :aria-label="`Search ${nounOf(f)}`" />
					</div>
					<div class="menu__list">
						<button
							v-for="o in visibleOptions(f)"
							:key="o.value"
							class="menu__opt"
							:class="{ on: chosen(f).includes(o.value) }"
							role="menuitemcheckbox"
							:aria-checked="chosen(f).includes(o.value) ? 'true' : 'false'"
							type="button"
							@click="toggleOption(f, o.value)"
						>
							<span class="check" aria-hidden="true"><i class="ri-check-line"></i></span><span class="lbl">{{ o.label }}</span>
						</button>
						<p v-if="!visibleOptions(f).length" class="menu__empty">No {{ nounOf(f) }} match “{{ search[f.key] }}”.</p>
					</div>
					<div v-if="f.apply" class="menu__foot menu__foot--split">
						<button class="link link--ul" type="button" @click="clearOptions(f)">Clear all</button>
						<button class="btn btn--primary btn--sm" type="button" @click="applyOptions(f)">Apply</button>
					</div>
					<div v-else class="menu__foot menu__foot--split">
						<span class="caption" style="color: var(--text-secondary)">{{ chosen(f).length }} selected</span>
						<button class="link link--ul" type="button" :disabled="!chosen(f).length" @click="clearOptions(f)">Clear</button>
					</div>
				</template>
			</div>

			<!-- Range -->
			<div
				v-else-if="kindOf(f) === 'range'"
				:id="menuId(f)"
				class="menu menu--form"
				:class="{ 'is-open': openKey === f.key }"
				role="dialog"
				:aria-label="f.label"
				@keydown="onMenuKeydown"
			>
				<form v-if="openKey === f.key && draftRange[f.key]" class="fform fform--pair" novalidate @submit.prevent="applyRange(f)">
					<label class="field"
						><span class="field__l">Minimum</span
						><input
							v-model="draftRange[f.key].min"
							class="input input--num"
							type="number"
							step="any"
							:aria-invalid="rangeInvalid(f) ? 'true' : undefined"
							:aria-describedby="rangeInvalid(f) ? `${menuId(f)}-e` : undefined"
					/></label>
					<label class="field"
						><span class="field__l">Maximum</span
						><input
							v-model="draftRange[f.key].max"
							class="input input--num"
							type="number"
							step="any"
							:aria-invalid="rangeInvalid(f) ? 'true' : undefined"
							:aria-describedby="rangeInvalid(f) ? `${menuId(f)}-e` : undefined"
					/></label>
					<p v-if="rangeInvalid(f)" :id="`${menuId(f)}-e`" class="field__err fform__row">
						<i class="ri-error-warning-line" aria-hidden="true"></i>The minimum is above the maximum.
					</p>
					<div class="menu__foot menu__foot--split fform__row">
						<button class="link link--ul" type="button" @click="clearRange(f)">Clear</button>
						<button class="btn btn--primary btn--sm" type="submit" :disabled="rangeInvalid(f)">Apply</button>
					</div>
				</form>
			</div>

			<!-- Exact -->
			<div
				v-else
				:id="menuId(f)"
				class="menu menu--form"
				:class="{ 'is-open': openKey === f.key }"
				role="dialog"
				:aria-label="f.label"
				@keydown="onMenuKeydown"
			>
				<form v-if="openKey === f.key" class="fform" @submit.prevent="applyExact(f)">
					<label class="field"
						><span class="field__l">{{ f.label }} equals</span
						><input v-model="draftExact[f.key]" class="input" type="text" :aria-describedby="f.hint ? `${menuId(f)}-h` : undefined" /><span
							v-if="f.hint"
							:id="`${menuId(f)}-h`"
							class="field__hint"
							>{{ f.hint }}</span
						></label
					>
					<div class="menu__foot menu__foot--split">
						<button class="link link--ul" type="button" @click="clearExact(f)">Clear</button>
						<button class="btn btn--primary btn--sm" type="submit">Apply</button>
					</div>
				</form>
			</div>
		</div>
		<button v-if="anyActive" class="link link--ul" type="button" style="margin-left: 4px" @click="clearAll">{{ clearAllLabel }}</button>
	</div>
</template>
