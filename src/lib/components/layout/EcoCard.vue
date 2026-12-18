<script setup lang="ts">
/**
 * Card — the resting surface: `--el-rest` and nothing more, and it does not lift on hover.
 * An optional head carries an eyebrow or a card title on the left and controls on the right
 * (`#actions`); the body holds the content. `#footer` sits after the body, edge to edge.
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
		/** Heading level of the title. */
		as?: "h2" | "h3" | "h4";
		/** Element to render. */
		tag?: string;
		/** Drop the body padding (tables, timetables and charts that run to the edge). */
		flush?: boolean;
		/**
		 * Grow to the bottom of the window when the page is short, for a screen that only shows this
		 * card (a log, a list); longer content grows past it as usual.
		 */
		fill?: boolean;
		/** Inline style on `card__body`, as the artifact uses for a chart under a stat head (`padding-top: 6px`). */
		bodyStyle?: StyleValue;
	}>(),
	{ as: "h2", tag: "div", flush: false, fill: false },
);
const root = ref<HTMLElement | null>(null);
useFillHeight(root, () => (props.fill ? "min" : false));

const slots = useSlots();
const hasHead = computed(() => !!(slots.head || slots.eyebrow || slots.title || slots.actions));
</script>

<template>
	<component :is="tag" ref="root" class="card" :class="{ 'card--fill': fill }">
		<div v-if="hasHead || eyebrow || title" class="card__head">
			<div v-if="eyebrow || $slots.eyebrow || $slots.head">
				<p v-if="eyebrow || $slots.eyebrow" class="eyebrow"><slot name="eyebrow">{{ eyebrow }}</slot></p>
				<component :is="as" v-if="title || $slots.title" class="card-title"><slot name="title">{{ title }}</slot></component>
				<slot name="head" />
			</div>
			<component :is="as" v-else-if="title || $slots.title" class="card-title"><slot name="title">{{ title }}</slot></component>
			<slot name="actions" />
		</div>
		<div class="card__body" :style="flush ? [bodyStyle, { padding: 0 }] : bodyStyle">
			<slot />
		</div>
		<slot name="footer" />
	</component>
</template>
