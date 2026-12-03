<script setup lang="ts">
/**
 * Divider — a hairline between two runs of content that belong to the same surface. With a
 * `label` it names the run below it ("Guardian details") in small caps, so it sits further from
 * what came before than from what follows; keep the label to a few words. Between cards or page
 * sections, use the section's own spacing instead of a rule. Set `first` when it opens its
 * container (drops the top margin).
 */
import { computed, useSlots } from "vue";
import { useEcoId } from "../../composables/useEcoId";

defineOptions({ name: "EcoDivider" });

const props = withDefaults(
	defineProps<{
		/** Text set on the rule (`divider__t`); the default slot overrides it. Without either, a plain `<hr>`. */
		label?: string;
		/** Where the label sits: at the start of the rule (the usual case) or centred on it. */
		align?: "start" | "center";
		/** First thing in its container: drops the top margin (`divider--first`). */
		first?: boolean;
	}>(),
	{ align: "start", first: false },
);

const slots = useSlots();
const labelId = useEcoId("dvd");
const labelled = computed(() => !!(props.label || slots.default));
</script>

<template>
	<div
		v-if="labelled"
		class="divider divider--label"
		:class="[`divider--${align}`, { 'divider--first': first }]"
		role="separator"
		:aria-labelledby="labelId"
	>
		<span :id="labelId" class="divider__t"><slot>{{ label }}</slot></span>
	</div>
	<hr v-else class="divider" :class="{ 'divider--first': first }" />
</template>
