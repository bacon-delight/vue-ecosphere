<script setup lang="ts">
/**
 * AreaChart — one series over time, drawn the way the system's cards draw it: a smoothed curve,
 * a gradient fading from 22% to nothing at the baseline, a dot on every point and a `tipbox`
 * per point on hover or focus. For a volume (requests received, storage used), never a rate.
 * No y-axis: lead with the figure in the head. `small` drops the month labels for small multiples;
 * pass a shared `max` so the multiples share a scale.
 */
import { computed, ref } from "vue";
import ChartFrame from "./ChartFrame.vue";
import type { ChartFormat, ChartSlot } from "./types";
import { useChartHover, useChartWidth } from "./useChart";
import { useEcoId } from "../../composables/useEcoId";
import { defaultFormat, r1, slotClass, smoothPath } from "./utils";

defineOptions({ name: "EcoAreaChart" });

const props = withDefaults(
	defineProps<{
		/** Period labels ("Mar"…"Oct"). */
		labels: string[];
		data: number[];
		/** Series slot; `1` is the accent. */
		seriesSlot?: ChartSlot;
		/** Highlighted label (index or text), in accent. Defaults to the latest. */
		current?: number | string;
		/** Text after each value in the tipbox: "requests". */
		unit?: string;
		valueFormat?: ChartFormat;
		/** Long period names for the hit labels ("March 2026"). */
		titles?: string[];
		/** Small multiple: no month labels, a bare title. */
		small?: boolean;
		/** Shared scale ceiling for small multiples. Default: this series' maximum. */
		max?: number;
		height?: number;
		width?: number;
		title?: string;
		subtitle?: string;
		caption?: string;
		ariaLabel?: string;
		emptyTitle?: string;
		emptyText?: string;
	}>(),
	{ seriesSlot: 1, small: false, emptyTitle: "No data yet", emptyText: "The curve appears after the first period closes." },
);

const emit = defineEmits<{ "active-change": [index: number | null] }>();

const fig = ref<HTMLElement | null>(null);
const W = useChartWidth(fig, () => (props.small ? 300 : 900), () => props.width);
const { active, open, close, focus, tabindexOf, onKeydown } = useChartHover((i) => emit("active-change", i));
const gradId = useEcoId("area-grad");

const fmt = computed(() => props.valueFormat ?? defaultFormat);
const n = computed(() => Math.min(props.labels.length || props.data.length, props.data.length));
const isEmpty = computed(() => n.value === 0);
const H = computed(() => props.height ?? (props.small ? 150 : 250));

const layout = computed(() => {
	const padX = 26;
	const top = 18;
	const base = props.small ? H.value - 18 : H.value - 46;
	const max = (props.max ?? Math.max(0, ...props.data.slice(0, n.value))) * 1.12 || 1;
	const step = n.value > 1 ? (W.value - padX * 2) / (n.value - 1) : 0;
	const x = (i: number) => (n.value > 1 ? padX + i * step : W.value / 2);
	const y = (v: number) => base - (Math.max(0, v) / max) * (base - top);
	return { padX, top, base, step: step || W.value - padX * 2, x, y };
});

const currentIdx = computed(() => {
	if (typeof props.current === "number") return props.current;
	if (typeof props.current === "string") return props.labels.indexOf(props.current);
	return n.value - 1;
});

const points = computed(() =>
	Array.from({ length: n.value }, (_, i) => ({ x: layout.value.x(i), y: layout.value.y(props.data[i]) })),
);
const line = computed(() => smoothPath(points.value));
const area = computed(() => {
	if (!points.value.length) return "";
	const L = layout.value;
	const last = points.value[points.value.length - 1];
	const first = points.value[0];
	return `${line.value} L${r1(last.x)} ${r1(L.base)} L${r1(first.x)} ${r1(L.base)} Z`;
});

const tips = computed(() => {
	const L = layout.value;
	return points.value.map((p, i) => {
		const text = `${fmt.value(props.data[i])}${props.unit ? ` ${props.unit}` : ""}`;
		const w = Math.max(74, Math.round(text.length * 5.8 + 4));
		const bx = Math.max(L.padX, Math.min(p.x - w / 2, W.value - L.padX - w));
		const by = Math.max(2, p.y - 34);
		const title = props.titles?.[i] ?? props.labels[i] ?? "";
		return {
			text,
			w,
			bx,
			by,
			hit: { x: p.x - L.step / 2, w: L.step },
			label: `${title}: ${text}.`,
		};
	});
});

const svgLabel = computed(() => props.ariaLabel ?? props.title ?? "Area chart");
</script>

<template>
	<ChartFrame
		:title="title"
		:subtitle="subtitle"
		:bare="small"
		:caption="caption"
		:empty="isEmpty"
		empty-icon="ri-line-chart-line"
		:empty-title="emptyTitle"
		:empty-text="emptyText"
		:empty-height="H"
	>
		<template v-if="$slots.head" #head><slot name="head" /></template>
		<template v-if="$slots.actions" #actions><slot name="actions" /></template>
		<template v-if="$slots.footer" #footer><slot name="footer" /></template>
		<div ref="fig" class="chart__fig" @keydown="onKeydown">
			<svg
				:class="['plot', 'plot--slot', slotClass(seriesSlot)]"
				:viewBox="`0 0 ${W} ${H}`"
				role="group"
				:aria-label="svgLabel"
			>
				<defs>
					<linearGradient :id="gradId" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stop-color="currentColor" stop-opacity=".22" />
						<stop offset="100%" stop-color="currentColor" stop-opacity="0" />
					</linearGradient>
				</defs>
				<line class="ax" :x1="r1(layout.padX)" :y1="r1(layout.base)" :x2="r1(W - layout.padX)" :y2="r1(layout.base)" aria-hidden="true" />
				<path class="area" :style="`fill:url(#${gradId})`" :d="area" aria-hidden="true" />
				<path class="line" :d="line" aria-hidden="true" />
				<template v-for="(p, i) in points" :key="i">
					<circle class="dot" :cx="r1(p.x)" :cy="r1(p.y)" r="3.8" aria-hidden="true" />
					<text
						v-if="!small"
						:class="['xl', i === currentIdx ? 'on' : null]"
						:x="r1(p.x)"
						:y="r1(layout.base + 32)"
						aria-hidden="true"
					>{{ labels[i] }}</text>
					<g :class="['pt', active === i ? 'on' : null]">
						<rect
							class="hit"
							:x="r1(tips[i].hit.x)"
							:y="r1(layout.top)"
							:width="r1(tips[i].hit.w)"
							:height="r1(layout.base - layout.top)"
							:tabindex="tabindexOf(i, points.length)"
							role="img"
							:aria-label="tips[i].label"
							@pointerenter="open(i)"
							@pointerleave="close"
							@focus="focus(i)"
							@blur="close"
						/>
						<rect
							class="tipbox"
							:x="r1(tips[i].bx)"
							:y="r1(tips[i].by)"
							:width="tips[i].w"
							height="22"
							rx="6"
							aria-hidden="true"
							:style="active === i ? 'opacity:1' : undefined"
						/>
						<text
							class="tiptxt"
							:x="r1(tips[i].bx + tips[i].w / 2)"
							:y="r1(tips[i].by + 15)"
							aria-hidden="true"
							:style="active === i ? 'opacity:1' : undefined"
						>{{ tips[i].text }}</text>
					</g>
				</template>
			</svg>
		</div>
	</ChartFrame>
</template>
