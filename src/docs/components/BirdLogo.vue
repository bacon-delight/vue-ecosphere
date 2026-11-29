<script setup lang="ts">
/**
 * The Ecosphere hummingbird, tinted with a token through a CSS mask so it follows
 * the palette (accent by default) instead of the PNG's fixed light blue.
 */
withDefaults(defineProps<{ size?: number; color?: string }>(), { size: 26, color: "var(--accent)" });
</script>

<template>
	<span
		class="bird"
		role="img"
		aria-label="Ecosphere"
		:style="{ width: `${size}px`, height: `${size}px`, background: color }"
	></span>
</template>

<style scoped>
.bird {
	display: inline-block;
	flex: 0 0 auto;
	-webkit-mask: url("/logo.png") center / contain no-repeat;
	mask: url("/logo.png") center / contain no-repeat;
}
</style>
