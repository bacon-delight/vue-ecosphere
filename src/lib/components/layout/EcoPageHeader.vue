<script setup lang="ts">
/**
 * PageHeader — eyebrow, title, one sentence of what the screen governs, and the actions on
 * the same baseline. Use the description to say what depends on this screen; leave it off
 * when the title is self-evident. Keep one primary button in `#actions`; a scope control
 * (CycleSelect) goes ahead of the buttons. Actions wrap rather than compress.
 */
defineOptions({ name: "EcoPageHeader" });

withDefaults(
	defineProps<{
		title?: string;
		eyebrow?: string;
		/** One sentence, capped at 64ch (`psub`). */
		description?: string;
		/** Heading level of the title. */
		as?: "h1" | "h2" | "h3";
	}>(),
	{ as: "h2" },
);
</script>

<template>
	<div class="ptop">
		<div>
			<p v-if="eyebrow || $slots.eyebrow" class="eyebrow"><slot name="eyebrow">{{ eyebrow }}</slot></p>
			<component :is="as" class="ptitle"><slot name="title">{{ title }}</slot></component>
			<p v-if="description || $slots.description" class="psub"><slot name="description">{{ description }}</slot></p>
		</div>
		<div v-if="$slots.actions" class="pacts"><slot name="actions" /></div>
	</div>
</template>
