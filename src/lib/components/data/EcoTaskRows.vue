<script setup lang="ts">
/**
 * TaskRows — wrap task rows in it: it owns the surface, the border and the dividers,
 * so a row is never flush against whatever happens to contain it.
 */
defineOptions({ name: "EcoTaskRows" });
</script>

<template>
	<div class="taskrows"><slot /></div>
</template>
