<script setup lang="ts">
/**
 * DataTable — the table with its working parts in one frame: a title and count with tools,
 * a bar for search and filter chips, the scrolling table, and a footer for the pager. When
 * rows are checked, the same top bar switches to `is-sel`: it says how many are selected,
 * shows the bulk actions (`#actions`) and "Clear selection" — one row of controls in two
 * states, never a second bar. Keep one filled button there; a destructive action names the
 * count ("Delete 2 requests"). Loading keeps the header with skeleton rows; no rows shows the
 * `#empty` slot inside the frame; a failed load shows a notice with Retry, never an empty table.
 * An `expandable` row opens its `#expanded` detail in a full-width row under it; keep that for
 * a row's secondary facts, and nest rows with `EcoTreeTable` instead.
 * Put any other table (e.g. `EcoTreeTable`) in the default slot to frame it instead.
 */
import { computed, ref, useSlots } from "vue";
import EcoTable from "./EcoTable.vue";
import { useFillHeight } from "../../composables/useFillHeight";
import type {
	EcoRowExpandable,
	EcoRowKey,
	EcoRowToggleLabel,
	EcoTableColumn,
	EcoTableRow,
	EcoTableSort,
} from "./types";

defineOptions({ name: "EcoDataTable" });

const props = withDefaults(
	defineProps<{
		title?: string;
		/** Total shown beside the title ("1,284"). */
		count?: string | number;
		/** Accessible name of the frame (defaults to `title`). */
		label?: string;
		columns?: EcoTableColumn[];
		rows?: EcoTableRow[];
		rowKey?: string | ((row: EcoTableRow) => EcoRowKey);
		/** Visually hidden caption (defaults to `title`). */
		caption?: string;
		compact?: boolean;
		sticky?: boolean;
		nowrap?: boolean;
		pinFirst?: boolean;
		pinLast?: boolean;
		rowHeader?: boolean;
		selectable?: boolean;
		manualSort?: boolean;
		loading?: boolean;
		/** Scroll area height, e.g. "330px" (the stylesheet default is 420px). */
		maxHeight?: string;
		/**
		 * Fill the page down to the bottom of the window, for a screen that only shows this table:
		 * the rows scroll inside the frame and the footer stays in view. Never shorter than 320px.
		 */
		fill?: boolean;
		rowLabel?: (row: EcoTableRow) => string;
		/** Message for a failed load; shows a notice with Retry instead of the table. */
		error?: string;
		errorTitle?: string;
		clearLabel?: string;
		/**
		 * Rows that open a detail row (`#expanded="{ row, index }"`) under them: `true` for every
		 * row, or a function picking them. Adds a toggle column after the selection column; bind
		 * `v-model:expanded`.
		 */
		expandable?: EcoRowExpandable;
		/** Name of a closed row's toggle: a prefix before `rowLabel(row)` ("Show details for"), or a function of the row. */
		expandLabel?: EcoRowToggleLabel;
		/** Name of an open row's toggle: a prefix before `rowLabel(row)` ("Hide details for"), or a function of the row. */
		collapseLabel?: EcoRowToggleLabel;
		/** Visually hidden header of the toggle column (default "Details"). */
		expandColumnLabel?: string;
	}>(),
	{
		columns: () => [],
		rows: () => [],
		rowKey: "id",
		sticky: true,
		nowrap: true,
		rowHeader: true,
		errorTitle: "Rows did not load.",
		clearLabel: "Clear selection",
		expandLabel: "Show details for",
		collapseLabel: "Hide details for",
		expandColumnLabel: "Details",
	},
);

const selected = defineModel<EcoRowKey[]>("selected", { default: () => [] });
const sort = defineModel<EcoTableSort | null>("sort", { default: null });
/** Keys of the rows whose detail row is open. */
const expanded = defineModel<EcoRowKey[]>("expanded", { default: () => [] });

const emit = defineEmits<{
	retry: [];
	/** A row's detail row opened. */
	expand: [row: EcoTableRow];
	/** A row's detail row closed. */
	collapse: [row: EcoTableRow];
}>();

const slots = useSlots();
const forwarded = computed(() =>
	Object.keys(slots).filter((n) => n.startsWith("cell-") || n.startsWith("head-") || n === "expanded"),
);

function clear() {
	selected.value = [];
}
const frame = ref<HTMLElement | null>(null);
useFillHeight(frame, () => (props.fill ? "height" : false));
const scrollStyle = computed(() => (props.maxHeight ? { maxHeight: props.maxHeight } : undefined));
const isEmpty = computed(() => !props.loading && !props.rows.length && !!slots.empty && !slots.default);
</script>

<template>
	<section ref="frame" class="dtable" :class="{ 'dtable--fill': fill }" :aria-label="label ?? title" :aria-busy="loading || undefined">
		<div v-if="selected.length" class="dtable__top is-sel">
			<span class="dtable__t" aria-live="polite">{{ selected.length }} selected</span>
			<span class="dtable__end">
				<slot name="actions" :selected="selected" :clear="clear" />
				<button class="btn btn--tertiary btn--sm" type="button" @click="clear">{{ clearLabel }}</button>
			</span>
		</div>
		<div v-else-if="title || $slots.tools" class="dtable__top">
			<span v-if="title" class="dtable__t">{{ title }}</span><span v-if="count != null" class="dtable__n">{{ count }}</span>
			<span v-if="$slots.tools" class="dtable__end"><slot name="tools" /></span>
		</div>
		<div v-if="$slots.bar" class="dtable__bar"><slot name="bar" /></div>

		<div v-if="error" class="notice" role="alert">
			<i class="notice__i ri-error-warning-line" aria-hidden="true"></i>
			<p class="notice__b"><b>{{ errorTitle }}</b> {{ error }}</p>
			<span class="notice__a" style="display: flex; gap: 8px">
				<slot name="error-actions">
					<button class="btn btn--secondary btn--sm" type="button" @click="emit('retry')">Retry</button>
				</slot>
			</span>
		</div>
		<slot v-else-if="isEmpty" name="empty" />
		<div v-else-if="$slots.default" class="dtable__scroll" :style="scrollStyle"><slot /></div>
		<EcoTable
			v-else
			v-model:selected="selected"
			v-model:sort="sort"
			v-model:expanded="expanded"
			wrap-class="dtable__scroll"
			:style="scrollStyle"
			:columns="columns"
			:rows="rows"
			:row-key="rowKey"
			:caption="caption ?? title"
			:compact="compact"
			:sticky="sticky"
			:nowrap="nowrap"
			:pin-first="pinFirst"
			:pin-last="pinLast"
			:row-header="rowHeader"
			:selectable="selectable"
			:manual-sort="manualSort"
			:loading="loading"
			:row-label="rowLabel"
			:expandable="expandable"
			:expand-label="expandLabel"
			:collapse-label="collapseLabel"
			:expand-column-label="expandColumnLabel"
			@expand="emit('expand', $event)"
			@collapse="emit('collapse', $event)"
		>
			<template v-for="name in forwarded" :key="name" #[name]="scope"><slot :name="name" v-bind="scope ?? {}" /></template>
		</EcoTable>

		<div v-if="$slots.footer" class="dtable__foot"><slot name="footer" /></div>
	</section>
</template>
