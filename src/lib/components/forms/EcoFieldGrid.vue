<script setup lang="ts">
/** Field grid — two fields side by side (`fgrid`), e.g. Title and Company. */
defineOptions({ name: "EcoFieldGrid" });

withDefaults(
	defineProps<{
		/** First thing in its container: drops the top margin (`fgrid--first`). */
		first?: boolean;
	}>(),
	{ first: false },
);
</script>

<template>
	<div class="fgrid" :class="{ 'fgrid--first': first }"><slot /></div>
</template>
