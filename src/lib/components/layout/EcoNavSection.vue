<script setup lang="ts">
/**
 * NavSection — a section label between groups of nav items, set as an eyebrow. A sidebar
 * that runs past about six items stops being scannable without them. Hidden in the rail.
 */
defineOptions({ name: "EcoNavSection" });

defineProps<{
	/** Label text; the default slot overrides it. */
	label?: string;
}>();
</script>

<template>
	<p class="eyebrow navsec"><slot>{{ label }}</slot></p>
</template>
