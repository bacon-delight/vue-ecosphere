<script setup lang="ts">
/**
 * PageGrid — the four column shapes a screen needs. `2` and `3` are auto-fit card grids
 * that reflow without breakpoints; `rail` is a working column beside a fixed `--rail-w` rail;
 * `studio` is the three-pane editor shape. All four stack to one column at 1240px.
 */
import type { PageGridLayout } from "./types";

defineOptions({ name: "EcoPageGrid" });

withDefaults(
	defineProps<{
		layout?: PageGridLayout;
		/** Element to render. */
		tag?: string;
	}>(),
	{ layout: "2", tag: "div" },
);
</script>

<template>
	<component :is="tag" class="cg" :class="`cg--${layout}`">
		<slot />
	</component>
</template>
