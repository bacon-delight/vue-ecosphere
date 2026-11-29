<script setup lang="ts">
/**
 * One live example: a heading, an optional sentence, the rendered slot on a stage,
 * and a "Show code" toggle revealing the `code` string.
 */
import { ref } from "vue";

const props = withDefaults(
	defineProps<{
		title: string;
		description?: string;
		code?: string;
		/** Stack children vertically and stretch them. */
		column?: boolean;
		/** Use the page canvas instead of a surface (for components that are themselves surfaces). */
		canvas?: boolean;
		/** No stage padding (full-bleed demos such as an app shell). */
		flush?: boolean;
	}>(),
	{ column: false, canvas: false, flush: false },
);

const open = ref(false);
const copied = ref(false);
async function copy() {
	if (!props.code) return;
	try {
		await navigator.clipboard.writeText(props.code.trim());
		copied.value = true;
		setTimeout(() => (copied.value = false), 1400);
	} catch {
		/* ignore */
	}
}
</script>

<template>
	<section class="demo">
		<h2 class="display-3 demo__t">{{ title }}</h2>
		<p v-if="description" class="body demo__d">{{ description }}</p>
		<div
			class="demo__stage"
			:class="{ 'demo__stage--col': column, 'demo__stage--canvas': canvas, 'demo__stage--flush': flush }"
		>
			<slot />
		</div>
		<div v-if="code" class="demo__bar" :class="{ 'is-open': open }">
			<button v-if="open" class="btn btn--tertiary btn--sm" type="button" @click="copy">
				<i :class="copied ? 'ri-check-line' : 'ri-file-copy-line'" aria-hidden="true"></i>{{ copied ? "Copied" : "Copy" }}
			</button>
			<button class="btn btn--tertiary btn--sm" type="button" :aria-expanded="open" @click="open = !open">
				<i class="ri-code-s-slash-line" aria-hidden="true"></i>{{ open ? "Hide code" : "Show code" }}
			</button>
		</div>
		<pre v-if="code && open" class="demo__code"><code>{{ code.trim() }}</code></pre>
	</section>
</template>
