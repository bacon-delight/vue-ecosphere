<script setup lang="ts">
/**
 * Table — the base table: a header, hairline-separated rows, figure columns and an optional
 * compact density. Data-driven: pass `columns` and `rows`, and override any cell with a
 * `#cell-<key>` slot or header with `#head-<key>`. Figures go in `numeric` columns
 * (`col-num`, right-aligned, tabular). Never striped. Selection is the violet tint with an
 * accent rule; sortable headers carry `aria-sort` and a `sortbtn`. Pin the identifying first
 * column and the action column of a wide table with `pinFirst` / `pinLast`.
 */
import { computed, ref } from "vue";
import type { EcoRowKey, EcoTableColumn, EcoTableRow, EcoTableSort } from "./types";

defineOptions({ name: "EcoTable" });

const props = withDefaults(
	defineProps<{
		columns: EcoTableColumn[];
		rows: EcoTableRow[];
		/** Row identity: a property name or a function (default `"id"`). */
		rowKey?: string | ((row: EcoTableRow) => EcoRowKey);
		/** Visually hidden caption naming the table. */
		caption?: string;
		compact?: boolean;
		/** Header stays put while the body scrolls (`table--sticky`). */
		sticky?: boolean;
		/** One line per row; a wide table scrolls sideways (`table--nowrap`). */
		nowrap?: boolean;
		/** Fixed layout (`table--fixedw`): column widths come from the header. */
		fixed?: boolean;
		/** Freeze the first (identifying) column. */
		pinFirst?: boolean;
		/** Freeze the last (action) column. */
		pinLast?: boolean;
		/** Render the first column as the row header (`th scope="row"`). */
		rowHeader?: boolean;
		/** Checkbox column with select-all; bind `v-model:selected`. */
		selectable?: boolean;
		/** Emit sort changes but leave `rows` in the given order (server-side sorting). */
		manualSort?: boolean;
		/** Skeleton rows with `aria-busy` while the page loads. */
		loading?: boolean;
		loadingRows?: number;
		/** Class of the scroll wrapper (default `tablewrap`; `EcoDataTable` passes `dtable__scroll`). */
		wrapClass?: string;
		/** Accessible name of a row's checkbox target; defaults to the first column's text. */
		rowLabel?: (row: EcoTableRow) => string;
		selectAllLabel?: string;
	}>(),
	{ rowKey: "id", loadingRows: 4, wrapClass: "tablewrap", selectAllLabel: "Select all rows on this page" },
);

const selected = defineModel<EcoRowKey[]>("selected", { default: () => [] });
const sort = defineModel<EcoTableSort | null>("sort", { default: null });

defineSlots<{
	[name: `cell-${string}`]: (props: { row: EcoTableRow; value: unknown; index: number }) => unknown;
	[name: `head-${string}`]: (props: { column: EcoTableColumn }) => unknown;
	empty?: () => unknown;
}>();

const keyOf = (row: EcoTableRow): EcoRowKey =>
	typeof props.rowKey === "function" ? props.rowKey(row) : (row[props.rowKey] as EcoRowKey);

function compare(a: unknown, b: unknown): number {
	const an = a == null || a === "";
	const bn = b == null || b === "";
	if (an || bn) return an && bn ? 0 : an ? 1 : -1;
	if (typeof a === "number" && typeof b === "number") return a - b;
	return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

const viewRows = computed(() => {
	const s = sort.value;
	if (!s || props.manualSort) return props.rows;
	const col = props.columns.find((c) => c.key === s.key);
	if (!col) return props.rows;
	const get = col.sortValue ?? ((r: EcoTableRow) => r[col.key] as string | number | null | undefined);
	const dir = s.dir === "desc" ? -1 : 1;
	return props.rows
		.map((r, i) => ({ r, i }))
		.sort((x, y) => compare(get(x.r), get(y.r)) * dir || x.i - y.i)
		.map((x) => x.r);
});

function toggleSort(col: EcoTableColumn) {
	const s = sort.value;
	if (!s || s.key !== col.key) sort.value = { key: col.key, dir: "asc" };
	else if (s.dir === "asc") sort.value = { key: col.key, dir: "desc" };
	else sort.value = null;
}
const ariaSort = (col: EcoTableColumn) =>
	sort.value?.key === col.key ? (sort.value.dir === "asc" ? "ascending" : "descending") : undefined;
const sortIcon = (col: EcoTableColumn) =>
	sort.value?.key === col.key && sort.value.dir === "desc" ? "ri-arrow-down-line" : "ri-arrow-up-line";

const pageKeys = computed(() => viewRows.value.map(keyOf));
const selSet = computed(() => new Set(selected.value));
const allSelected = computed(() => pageKeys.value.length > 0 && pageKeys.value.every((k) => selSet.value.has(k)));
const someSelected = computed(() => !allSelected.value && pageKeys.value.some((k) => selSet.value.has(k)));

function toggleAll() {
	const page = new Set(pageKeys.value);
	selected.value = allSelected.value
		? selected.value.filter((k) => !page.has(k))
		: [...selected.value, ...pageKeys.value.filter((k) => !selSet.value.has(k))];
}
function toggleRow(k: EcoRowKey) {
	selected.value = selSet.value.has(k) ? selected.value.filter((x) => x !== k) : [...selected.value, k];
}

const labelOf = (row: EcoTableRow) => (props.rowLabel ? props.rowLabel(row) : String(row[props.columns[0]?.key ?? ""] ?? ""));

function display(col: EcoTableColumn, row: EcoTableRow) {
	const v = row[col.key];
	if (col.format) return col.format(v, row);
	return v == null ? "" : String(v);
}

const last = computed(() => props.columns.length - 1);
const colspan = computed(() => props.columns.length + (props.selectable ? 1 : 0));
const pinned = computed(() => props.pinFirst || props.pinLast);

function cellClass(col: EcoTableColumn, i: number) {
	return {
		"col-num": col.numeric,
		"col-act": col.action,
		"is-pin": props.pinFirst && i === 0,
		"is-pin--next": props.pinFirst && i === 0 && props.selectable,
		"is-pin-end": props.pinLast && i === last.value,
	};
}

const SKEL = ["58%", "71%", "44%", "66%", "52%", "63%"];

const scrolled = ref(false);
function onScroll(e: Event) {
	scrolled.value = (e.target as HTMLElement).scrollLeft > 0;
}
</script>

<template>
	<div :class="[wrapClass, { 'is-scrolled': scrolled }]" @scroll.passive="onScroll">
		<table
			class="table"
			:class="{
				'table--compact': compact,
				'table--sticky': sticky,
				'table--nowrap': nowrap,
				'table--fixedw': fixed,
				'table--pinned': pinned && wrapClass === 'tablewrap',
			}"
			:aria-busy="loading || undefined"
		>
			<caption v-if="caption" class="sr">{{ caption }}</caption>
			<thead>
				<tr>
					<th v-if="selectable" class="col-sel" :class="{ 'is-pin': pinFirst }" scope="col">
						<input
							class="cbox"
							type="checkbox"
							:checked="allSelected"
							:indeterminate="someSelected"
							:disabled="loading || !pageKeys.length"
							:aria-label="selectAllLabel"
							@change="toggleAll"
						/>
					</th>
					<th
						v-for="(col, i) in columns"
						:key="col.key"
						:class="cellClass(col, i)"
						scope="col"
						:aria-sort="col.sortable ? ariaSort(col) : undefined"
						:style="col.width ? { width: col.width } : undefined"
					>
						<slot :name="`head-${col.key}`" :column="col">
							<button v-if="col.sortable" class="sortbtn" type="button" @click="toggleSort(col)">
								{{ col.label }}<i :class="sortIcon(col)" aria-hidden="true"></i>
							</button>
							<span v-else-if="col.srLabel || col.action" class="sr">{{ col.label }}</span>
							<template v-else>{{ col.label }}</template>
						</slot>
					</th>
				</tr>
			</thead>
			<tbody>
				<template v-if="loading">
					<tr v-for="n in loadingRows" :key="`sk${n}`" aria-hidden="true">
						<td :colspan="colspan"><span class="skel" :style="{ width: SKEL[(n - 1) % SKEL.length] }"></span></td>
					</tr>
				</template>
				<tr v-else-if="!viewRows.length && $slots.empty">
					<td :colspan="colspan"><slot name="empty" /></td>
				</tr>
				<template v-else>
					<tr v-for="(row, ri) in viewRows" :key="keyOf(row)" :class="{ 'is-sel': selectable && selSet.has(keyOf(row)) }">
						<td v-if="selectable" class="col-sel" :class="{ 'is-pin': pinFirst }">
							<input
								class="cbox"
								type="checkbox"
								:checked="selSet.has(keyOf(row))"
								:aria-label="`Select ${labelOf(row)}`"
								@change="toggleRow(keyOf(row))"
							/>
						</td>
						<component
							:is="rowHeader && i === 0 ? 'th' : 'td'"
							v-for="(col, i) in columns"
							:key="col.key"
							:class="cellClass(col, i)"
							:scope="rowHeader && i === 0 ? 'row' : undefined"
						>
							<slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]" :index="ri">{{ display(col, row) }}</slot>
						</component>
					</tr>
				</template>
			</tbody>
		</table>
	</div>
</template>
