<script setup lang="ts">
/** Tag — one pill in a tag cloud (`tag`), e.g. a shared group or school. Sits inside `EcoTags`. */
defineOptions({ name: "EcoTag" });

defineProps<{
	/** Text label; the default slot overrides it. */
	label?: string;
}>();
</script>

<template>
	<span class="tag"><slot>{{ label }}</slot></span>
</template>
