<script setup lang="ts">
/**
 * A RemixIcon glyph (the icon font ships with the stylesheet).
 * Decorative by default; pass `label` to make it meaningful to assistive tech.
 */
import { computed } from "vue";
import type { IconName } from "../../types";

defineOptions({ name: "EcoIcon" });

const props = defineProps<{
	/** RemixIcon name without `ri-`, e.g. `"add-line"`. A full `"ri-add-line"` also works. */
	name: IconName;
	/** Accessible name. Omit for a decorative icon (`aria-hidden`). */
	label?: string;
}>();

const cls = computed(() => (props.name.startsWith("ri-") ? props.name : `ri-${props.name}`));
</script>

<template>
	<i v-if="label" :class="cls" role="img" :aria-label="label"></i>
	<i v-else :class="cls" aria-hidden="true"></i>
</template>
