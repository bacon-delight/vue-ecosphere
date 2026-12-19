<script setup lang="ts">
/**
 * Heatmap — one amount across two categories, such as requests by weekday and hour: a CSS grid of
 * cells with the row and column headers, each cell shaded on the chart ramp in five steps. Step 0
 * (`--p0`) is zero; steps 1–4 (`--p2`…`--p5`) are the quartiles of the distinct values above zero,
 * so a few busy hours never wash out the rest and a run of equal low counts never takes the top
 * step. A missing value is a blank cell, never a zero.
 * The grid is `role="grid"` and one tab stop: the arrow keys move between cells, Home and End to the
 * ends of a row, Ctrl+Home and Ctrl+End to the first and last cell. The cell under the pointer or
 * focus opens a ChartTooltip. Each cell is named "<row> <column>: <value>".
 */
import { computed, ref, watch } from "vue";
import EcoChartTooltip from "./EcoChartTooltip.vue";
import type { ChartAnchor, ChartFormat } from "./types";
import { defaultFormat, heatCuts, heatmapProblem, heatStep } from "./utils";

defineOptions({ name: "EcoHeatmap" });

const props = withDefaults(
	defineProps<{
		/** Row labels, top to bottom: "Mon"…"Sun". */
		rows: string[];
		/** Column labels, left to right: "0"…"23". */
		columns: string[];
		/** One row of values per row label, one value per column (`rows.length` × `columns.length`). */
		values: number[][];
		/** Accessible name of the grid: "Requests by weekday and hour". */
		ariaLabel?: string;
		/** Formats a value for the tooltip and each cell's label: `(v) => v + " requests"`. */
		format?: ChartFormat;
	}>(),
	{ ariaLabel: "Heatmap" },
);

interface Cell {
	key: string;
	/** 0–4, or null for a blank cell (no value). */
	step: number | null;
	text: string;
	label: string;
}

const fmt = computed(() => props.format ?? defaultFormat);

const grid = computed(() => {
	const raw = props.rows.map((_, r) =>
		props.columns.map((_, c) => {
			const v = props.values?.[r]?.[c];
			return typeof v === "number" && Number.isFinite(v) ? v : null;
		}),
	);
	const cuts = heatCuts(raw.flat().filter((v): v is number => v !== null));
	return props.rows.map((row, r) =>
		props.columns.map((col, c): Cell => {
			const v = raw[r][c];
			const text = v === null ? "no data" : fmt.value(v);
			return { key: `${r}-${c}`, step: v === null ? null : heatStep(v, cuts), text, label: `${row} ${col}: ${text}` };
		}),
	);
});

/* A grid that is not rows × columns still renders: warn once per shape, never throw. */
const problem = computed(() => heatmapProblem(props.rows, props.columns.length, props.values));
watch(
	problem,
	(msg) => {
		if (msg) console.warn(`[vue-ecosphere] ${msg}`);
	},
	{ immediate: true },
);

const root = ref<HTMLElement | null>(null);
/** The cell under the pointer or focus, whose tooltip is open. */
const active = ref<{ r: number; c: number } | null>(null);
const anchor = ref<ChartAnchor | null>(null);
/** The grid's one tab stop (a roving tabindex): the last cell focused, the first at the start. */
const roving = ref({ r: 0, c: 0 });

const clamp = (v: number, n: number) => Math.min(Math.max(v, 0), Math.max(n - 1, 0));
const stop = computed(() => ({ r: clamp(roving.value.r, props.rows.length), c: clamp(roving.value.c, props.columns.length) }));
const tabindexOf = (r: number, c: number) => (r === stop.value.r && c === stop.value.c ? 0 : -1);

function cellClass(cell: Cell) {
	return ["heatmap__cell", cell.step === null ? "heatmap__cell--blank" : `heatmap__cell--${cell.step}`];
}

function open(r: number, c: number, el: HTMLElement) {
	active.value = { r, c };
	const frame = root.value;
	if (!frame) return;
	const box = el.getBoundingClientRect();
	const f = frame.getBoundingClientRect();
	anchor.value = { x: box.left - f.left + box.width / 2, y: box.top - f.top + box.height / 2, half: box.width / 2 };
}
function close() {
	active.value = null;
}
function onFocus(r: number, c: number, e: FocusEvent) {
	roving.value = { r, c };
	open(r, c, e.currentTarget as HTMLElement);
}

function onKeydown(e: KeyboardEvent) {
	if (!(e.target as HTMLElement | null)?.classList?.contains("heatmap__cell")) return;
	const { r, c } = stop.value;
	const last = { r: props.rows.length - 1, c: props.columns.length - 1 };
	let next: { r: number; c: number } | null = null;
	if (e.key === "ArrowRight") next = { r, c: Math.min(c + 1, last.c) };
	else if (e.key === "ArrowLeft") next = { r, c: Math.max(c - 1, 0) };
	else if (e.key === "ArrowDown") next = { r: Math.min(r + 1, last.r), c };
	else if (e.key === "ArrowUp") next = { r: Math.max(r - 1, 0), c };
	else if (e.key === "Home") next = e.ctrlKey ? { r: 0, c: 0 } : { r, c: 0 };
	else if (e.key === "End") next = e.ctrlKey ? last : { r, c: last.c };
	if (!next) return;
	e.preventDefault();
	roving.value = next;
	const row = root.value?.querySelectorAll(".heatmap__row")[next.r + 1];
	row?.querySelectorAll<HTMLElement>(".heatmap__cell")[next.c]?.focus();
}

const tip = computed(() => {
	const at = active.value;
	const cell = at ? grid.value[at.r]?.[at.c] : undefined;
	if (!at || !cell) return null;
	const title = `${props.rows[at.r]} ${props.columns[at.c]}`;
	return cell.step === null ? { title, total: "—", note: "No data." } : { title, total: cell.text, note: undefined };
});
</script>

<template>
	<div ref="root" class="heatmap">
		<!-- The grid scrolls sideways inside itself when the cells reach their minimum width (a phone),
		     never the page; the tooltip stays outside it, placed over the visible part. -->
		<div class="heatmap__scroll">
			<div class="heatmap__grid" role="grid" :aria-label="ariaLabel" :style="{ '--heatmap-cols': columns.length }" @keydown="onKeydown">
				<div class="heatmap__row" role="row">
					<div class="heatmap__corner" role="gridcell"></div>
					<div v-for="(col, c) in columns" :key="c" class="heatmap__col" role="columnheader">{{ col }}</div>
				</div>
				<div v-for="(row, r) in rows" :key="r" class="heatmap__row" role="row">
					<div class="heatmap__head" role="rowheader">{{ row }}</div>
					<div
						v-for="(cell, c) in grid[r]"
						:key="cell.key"
						:class="cellClass(cell)"
						role="gridcell"
						:tabindex="tabindexOf(r, c)"
						:aria-label="cell.label"
						@pointerenter="open(r, c, $event.currentTarget as HTMLElement)"
						@pointerleave="close"
						@focus="onFocus(r, c, $event)"
						@blur="close"
					></div>
				</div>
			</div>
		</div>
		<EcoChartTooltip
			:open="tip !== null"
			:anchor="anchor"
			:title="tip?.title"
			:total="tip?.total"
			:note="tip?.note"
			@close="close"
		/>
	</div>
</template>
