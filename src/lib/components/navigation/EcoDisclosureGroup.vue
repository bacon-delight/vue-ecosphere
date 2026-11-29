<script setup lang="ts">
/**
 * DisclosureGroup — the bordered `discs` accordion: one frame, hairline dividers, 48px rows.
 * Each item opens on its own by default; `exclusive` keeps one open at a time (the native
 * `details[name]` behaviour) for parallel, mutually exclusive answers such as FAQs.
 * Do not nest an accordion inside an accordion.
 */
import { provide, ref } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import { DISCLOSURE_GROUP } from "./disclosure";

defineOptions({ name: "EcoDisclosureGroup" });

const props = withDefaults(defineProps<{ /** One open at a time. */ exclusive?: boolean; /** Explicit group name (defaults to a generated id). */ name?: string }>(), {
	exclusive: false,
});

const generated = useEcoId("discs");
provide(DISCLOSURE_GROUP, {
	get name() {
		return props.exclusive ? (props.name ?? generated) : undefined;
	},
	openId: ref<string | null>(null),
});
</script>

<template>
	<div class="discs"><slot /></div>
</template>
