<script setup lang="ts">
/**
 * Section — the section below the fold: a display-face heading with one link or control
 * opposite it (`#action`), `--gap-section` clear of what came before.
 */
defineOptions({ name: "EcoSection" });

withDefaults(
	defineProps<{
		title?: string;
		/** Heading level of the title. */
		as?: "h2" | "h3" | "h4";
		/** Element to render. */
		tag?: string;
	}>(),
	{ as: "h3", tag: "section" },
);
</script>

<template>
	<component :is="tag" class="csec">
		<div class="csec__h">
			<component :is="as" class="csec__t"><slot name="title">{{ title }}</slot></component>
			<slot name="action" />
		</div>
		<slot />
	</component>
</template>
