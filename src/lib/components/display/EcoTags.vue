<script setup lang="ts">
/** Tags — a wrapping tag cloud (`tags`), e.g. "what you have in common". Pass `items` or `EcoTag` children. */
import EcoTag from "./EcoTag.vue";

defineOptions({ name: "EcoTags" });

defineProps<{
	/** Tag labels; the default slot overrides them. */
	items?: string[];
}>();
</script>

<template>
	<div class="tags">
		<slot>
			<EcoTag v-for="t in items" :key="t" :label="t" />
		</slot>
	</div>
</template>
