<script setup lang="ts">
/**
 * Skeleton — loading placeholders shaped like the content they stand in for: rows for a list,
 * bars for a table, a block for a chart. A grey box reads as "something is loading"; use
 * `EcoPlaceholder` (a hatch) for space that is simply empty.
 *
 * Give it a `label` to make it the loading region itself (`loading`, `role="status"`):
 * `layout="block"` for a view or panel (with a hidden status line), `"inline"` inside a card or
 * drawer section (with a visible `body-sm` line), `"line"` for one form field's options.
 * Set `aria-busy="true"` on the region whose content is being replaced.
 */
import { computed, type FunctionalComponent } from "vue";
import type { SkeletonLayout, SkeletonShape } from "./types";

defineOptions({ name: "EcoSkeleton" });

const props = withDefaults(
	defineProps<{
		shape?: SkeletonShape;
		/** Rows (`row`), lines (`lines`) or bars (`bar`) to draw. */
		count?: number;
		/** CSS width of a `bar` or `circle`. */
		width?: string;
		/** CSS height of a `bar` or `circle`. */
		height?: string;
		/** On a filled ground (`skel--onfill`). */
		onfill?: boolean;
		/** What is loading ("Loading invoices…"). Wraps the shapes in a `loading` status region. */
		label?: string;
		layout?: SkeletonLayout;
		/** In a `block` layout, lead with a 24px heading bar about 35% wide. */
		heading?: boolean;
	}>(),
	{ shape: "bar", count: 1, layout: "block" },
);

/** Row text widths, taken from the artifact's loading rows. */
const ROW_WIDTHS: [string, string][] = [
	["38%", "62%"],
	["44%", "56%"],
	["32%", "68%"],
];

/** Renders its children with no wrapper element (an unlabelled skeleton is just its shapes). */
const Bare: FunctionalComponent = (_, { slots }) => slots.default?.();

const wrapper = computed(() =>
	props.label
		? {
				is: "div",
				attrs: {
					class: ["loading", { "loading--inline": props.layout === "inline" }],
					role: "status",
					"aria-label": props.layout === "block" ? props.label : undefined,
				},
			}
		: { is: Bare, attrs: {} },
);

const n = computed(() => Math.max(1, Math.floor(props.count)));
const skel = computed(() => ["skel", { "skel--onfill": props.onfill }]);

const barStyle = computed(() => ({ width: props.width, height: props.height }));
const circleStyle = computed(() => ({ width: props.width, height: props.height ?? props.width }));

const lineWidths = computed(() =>
	Array.from({ length: n.value }, (_, i) => (i === n.value - 1 && n.value > 1 ? "60%" : "100%")),
);
</script>

<template>
	<p v-if="label && layout === 'line'" class="loading loading--line" role="status">
		<span :class="skel" aria-hidden="true"></span><span class="body-sm">{{ label }}</span>
	</p>
	<component :is="wrapper.is" v-else v-bind="wrapper.attrs">
		<p v-if="label && layout === 'inline'" class="body-sm">{{ label }}</p>
		<span v-if="label && layout === 'block' && heading" :class="skel" style="width: 35%; height: 24px" aria-hidden="true"></span>

		<template v-if="shape === 'row'">
			<div v-for="i in n" :key="i" class="skelrow" aria-hidden="true">
				<span :class="[skel, 'skel--circle', 'skelrow__av']"></span>
				<span class="skelrow__b">
					<span :class="skel" :style="{ width: ROW_WIDTHS[(i - 1) % 3][0], height: '9px' }"></span>
					<span :class="skel" :style="{ width: ROW_WIDTHS[(i - 1) % 3][1], height: '9px' }"></span>
				</span>
				<span :class="[skel, 'skelrow__d']"></span>
			</div>
		</template>
		<div v-else-if="shape === 'lines'" style="display: flex; flex-direction: column; gap: 10px" aria-hidden="true">
			<span v-for="(w, i) in lineWidths" :key="i" :class="skel" :style="{ width: w, height: '9px' }"></span>
		</div>
		<span v-else-if="shape === 'circle'" :class="[skel, 'skel--circle']" :style="circleStyle" aria-hidden="true"></span>
		<template v-else>
			<span v-for="i in n" :key="i" :class="skel" :style="barStyle" aria-hidden="true"></span>
		</template>

		<span v-if="label && layout === 'block'" class="sr">{{ label }}</span>
	</component>
</template>
