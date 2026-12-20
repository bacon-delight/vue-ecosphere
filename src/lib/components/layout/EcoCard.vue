<script setup lang="ts">
/**
 * Card — the resting surface: `--el-rest` and nothing more, and it does not lift on hover.
 * An optional head carries an eyebrow, a card title and a muted one-line subtitle on the left and
 * controls on the right (`#actions`); the body holds the content. `#footer` sits after the body in
 * `card__foot`, inset like the body (a button or link there is padded, laid out in a row). `flushFooter`
 * drops that padding for a bar that brings its own (a pager bar). Keep the eyebrow to a short label: a sentence about the card is its subtitle.
 */
import { computed, ref, useSlots, type StyleValue } from "vue";
import { useFillHeight } from "../../composables/useFillHeight";

defineOptions({ name: "EcoCard" });

const props = withDefaults(
	defineProps<{
		/** Small caps label at the top of the head. */
		eyebrow?: string;
		/** Card title (`card-title`). */
		title?: string;
		/** Muted one-line description under the title (`card__sub`). The `#subtitle` slot overrides it. */
		subtitle?: string;
		/** Heading level of the title. */
		as?: "h2" | "h3" | "h4";
		/** Element to render. */
		tag?: string;
		/**
		 * Drop the body padding (`card__body--flush`) for tables, timetables and charts that run to the
		 * edge. A table, data table or task list straight inside drops its own frame and shares the card's.
		 */
		flush?: boolean;
		/**
		 * Grow to the bottom of the window when the page is short, for a screen that only shows this
		 * card (a log, a list); longer content grows past it as usual.
		 */
		fill?: boolean;
		/** Inline style on `card__body`, as the artifact uses for a chart under a stat head (`padding-top: 6px`). */
		bodyStyle?: StyleValue;
		/** Run the `#footer` edge to edge, with no padding, for a bar that brings its own (`EcoPagination form="bar"`). */
		flushFooter?: boolean;
	}>(),
	{ as: "h2", tag: "div", flush: false, fill: false, flushFooter: false },
);
const root = ref<HTMLElement | null>(null);
useFillHeight(root, () => (props.fill ? "min" : false));

const slots = useSlots();
const hasHead = computed(() => !!(slots.head || slots.eyebrow || slots.title || slots.subtitle || slots.actions));
</script>

<template>
	<component :is="tag" ref="root" class="card" :class="{ 'card--fill': fill }">
		<div v-if="hasHead || eyebrow || title || subtitle" class="card__head">
			<div v-if="eyebrow || $slots.eyebrow || subtitle || $slots.subtitle || $slots.head">
				<p v-if="eyebrow || $slots.eyebrow" class="eyebrow"><slot name="eyebrow">{{ eyebrow }}</slot></p>
				<component :is="as" v-if="title || $slots.title" class="card-title"><slot name="title">{{ title }}</slot></component>
				<p v-if="subtitle || $slots.subtitle" class="card__sub"><slot name="subtitle">{{ subtitle }}</slot></p>
				<slot name="head" />
			</div>
			<component :is="as" v-else-if="title || $slots.title" class="card-title"><slot name="title">{{ title }}</slot></component>
			<slot name="actions" />
		</div>
		<div class="card__body" :class="{ 'card__body--flush': flush }" :style="bodyStyle">
			<slot />
		</div>
		<div v-if="$slots.footer" class="card__foot" :class="{ 'card__foot--flush': flushFooter }">
			<slot name="footer" />
		</div>
	</component>
</template>
