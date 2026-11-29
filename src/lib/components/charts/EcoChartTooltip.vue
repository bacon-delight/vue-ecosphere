<script setup lang="ts">
/**
 * ChartTooltip — the `ctip` card that opens beside the column or point under the pointer or
 * keyboard focus: the period as a title, a total, one keyed row per series (top segment first)
 * and a note. Place it inside `chart__fig`, after the `svg`. It stays `aria-hidden`: the hit
 * area's label already says everything. Escape closes it.
 */
import { nextTick, onBeforeUnmount, ref, watch } from "vue";
import type { ChartAnchor, ChartTooltipRow } from "./types";
import { placeTooltip, slotClass } from "./utils";

defineOptions({ name: "EcoChartTooltip" });

const props = withDefaults(
	defineProps<{
		/** The period: "October 2026". */
		title?: string;
		/** Headline figure; "—" when the period has no data. */
		total?: string;
		unit?: string;
		rows?: ChartTooltipRow[];
		note?: string;
		/** Shown (removes `hidden`). */
		open?: boolean;
		/** The mark, in px relative to `chart__fig`. The card is placed beside it and clamped to the frame. */
		anchor?: ChartAnchor | null;
		/** Render in flow (for documentation and static cards) instead of absolutely placed. */
		inline?: boolean;
	}>(),
	{ open: false, inline: false, rows: () => [] },
);

const emit = defineEmits<{ close: [] }>();

const el = ref<HTMLElement | null>(null);
const pos = ref<{ left: number; top: number } | null>(null);

async function place() {
	if (props.inline || !props.open || !props.anchor) return;
	await nextTick();
	const node = el.value;
	const frame = node?.parentElement;
	if (!node || !frame) return;
	pos.value = placeTooltip(
		props.anchor,
		{ width: frame.clientWidth, height: frame.clientHeight },
		{ width: node.offsetWidth, height: node.offsetHeight },
	);
}

function onKey(e: KeyboardEvent) {
	if (e.key === "Escape") emit("close");
}

watch(
	() => [props.open, props.anchor?.x, props.anchor?.y, props.title, props.rows.length],
	() => {
		place();
		if (typeof document === "undefined") return;
		document.removeEventListener("keydown", onKey);
		if (props.open && !props.inline) document.addEventListener("keydown", onKey);
	},
	{ immediate: true },
);
onBeforeUnmount(() => {
	if (typeof document !== "undefined") document.removeEventListener("keydown", onKey);
});

function rowClass(r: ChartTooltipRow) {
	return ["ctip__row", r.slot !== undefined ? slotClass(r.slot) : null];
}
</script>

<template>
	<div
		ref="el"
		class="ctip"
		aria-hidden="true"
		:hidden="!inline && !open"
		:style="inline ? 'position:relative' : pos ? `left:${pos.left}px;top:${pos.top}px` : undefined"
	>
		<p v-if="title" class="ctip__t">{{ title }}</p>
		<p v-if="total" class="ctip__total">{{ total }}<span v-if="unit" class="ctip__unit">{{ unit }}</span></p>
		<ul v-if="rows.length" class="ctip__rows">
			<li v-for="(r, i) in rows" :key="i" :class="rowClass(r)">
				<span v-if="r.slot !== undefined" :class="r.key === 'key' ? 'legend__key' : 'legend__sw'"></span>
				<span class="ctip__label">{{ r.label }}</span>
				<span class="ctip__n">{{ r.value }}</span>
			</li>
		</ul>
		<p v-if="note" class="ctip__note">{{ note }}</p>
		<slot />
	</div>
</template>
