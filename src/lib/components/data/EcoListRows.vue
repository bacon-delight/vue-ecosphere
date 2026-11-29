<script setup lang="ts">
/**
 * ListRows — the surface that holds a stack of `EcoListRow`s and owns their dividers.
 */
defineOptions({ name: "EcoListRows" });
</script>

<template>
	<div class="listrows"><slot /></div>
</template>
