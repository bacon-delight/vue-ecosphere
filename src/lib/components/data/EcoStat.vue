<script setup lang="ts">
/**
 * Stat — the figure a dashboard leads with: an eyebrow, a value with its delta, and
 * optionally a segmented bar with its legend. Lead with the number, not a chart. Say what the
 * delta is measured against or leave it off. The figure is always `--font-num`, tabular.
 * Put a period control (`wknav`) in the `#actions` slot.
 */
import { computed } from "vue";
import type { EcoStatSegment } from "./types";

defineOptions({ name: "EcoStat" });

const props = withDefaults(
	defineProps<{
		/** Eyebrow label, e.g. "Requests closed". */
		label?: string;
		value?: string | number;
		/** Delta text, e.g. "32%". */
		delta?: string;
		/** Direction of the delta: arrow and colour (`stat__delta--down`). */
		trend?: "up" | "down";
		/** Segments of the bar under the figure. */
		segments?: EcoStatSegment[];
	}>(),
	{ trend: "up" },
);

const RAMP = ["var(--p5)", "var(--p2)", "var(--p0)", "var(--p4)", "var(--p3)", "var(--p1)"];
const segs = computed(() =>
	(props.segments ?? []).map((s, i) => ({
		...s,
		color: s.color ?? RAMP[i % RAMP.length],
		display: s.display ?? `${s.value}%`,
	})),
);
</script>

<template>
	<div>
		<div v-if="label || value != null || $slots.actions" class="card__head">
			<div>
				<p v-if="label" class="eyebrow">{{ label }}</p>
				<div v-if="value != null" class="stat__value">
					<span class="stat__n">{{ value }}</span>
					<span v-if="delta" class="stat__delta" :class="{ 'stat__delta--down': trend === 'down' }"
						><i :class="trend === 'down' ? 'ri-arrow-down-line' : 'ri-arrow-up-line'" aria-hidden="true"></i
						><span class="sr">{{ trend === "down" ? "Down " : "Up " }}</span>{{ delta }}</span
					>
				</div>
			</div>
			<slot name="actions" />
		</div>
		<template v-if="segs.length">
			<div class="segbar" aria-hidden="true">
				<span v-for="s in segs" :key="s.label" :style="{ flex: s.value, background: s.color }"></span>
			</div>
			<div class="legend">
				<div v-for="s in segs" :key="s.label" class="legend__row">
					<span class="legend__dot" :style="{ background: s.color }"></span>
					<span class="legend__label">{{ s.label }}</span><span class="legend__n">{{ s.display }}</span>
				</div>
			</div>
		</template>
	</div>
</template>
