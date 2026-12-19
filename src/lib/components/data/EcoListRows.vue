<script setup lang="ts">
/**
 * ListRows — the surface that holds a stack of `EcoListRow`s and owns their dividers. It is a size
 * container: in a narrow card the rows drop the preview (720px and below) and stack (520px and
 * below), as they do in a narrow window. It takes its width from its container.
 */
defineOptions({ name: "EcoListRows" });
</script>

<template>
	<div class="listrows"><slot /></div>
</template>
