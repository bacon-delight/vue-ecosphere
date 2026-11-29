<script setup lang="ts">
/**
 * Placeholder — the `ph` hatch for space that is empty (a book spine, an image slot), and with
 * `caption` the `scan` viewport a scanned page sits in, captioned on an ink plate. A hatch reads
 * as "nothing is here"; use `EcoSkeleton` for "something is loading". Put the page and question
 * in the caption so a marker knows which sheet a cropped answer came from.
 */
import { computed } from "vue";

defineOptions({ name: "EcoPlaceholder" });

const props = defineProps<{
	/** CSS width (e.g. "120px"). Omit to size it from the layout. */
	width?: string;
	/** CSS height. */
	height?: string;
	/** CSS border radius, e.g. "var(--r-md)". */
	radius?: string;
	/** Render the `scan` viewport with this caption ("Scanned sheet · page 2 of 4"). */
	caption?: string;
}>();

const style = computed(() => ({ width: props.width, height: props.height, borderRadius: props.radius }));
</script>

<template>
	<div v-if="caption" class="scan ph" :style="style">
		<slot />
		<span class="scan__cap">{{ caption }}</span>
	</div>
	<span v-else class="ph" :style="style"><slot /></span>
</template>
