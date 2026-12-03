<script setup lang="ts">
/**
 * One live example: a heading, an optional sentence, the rendered slot on a stage,
 * and a "Show code" toggle revealing the `code` string (Vue) or the `react` string (React),
 * whichever framework the reader picked. The stage is rendered with vue-ecosphere for both:
 * the two packages render the same markup.
 */
import { computed, ref } from "vue";
import { framework } from "../framework";
import { reportBlock } from "../ssr";

const props = withDefaults(
	defineProps<{
		title: string;
		description?: string;
		/** The Vue (vue-ecosphere) snippet. */
		code?: string;
		/** The same example for React (react-ecosphere). */
		react?: string;
		/** Stack children vertically and stretch them. */
		column?: boolean;
		/** Use the page canvas instead of a surface (for components that are themselves surfaces). */
		canvas?: boolean;
		/** No stage padding (full-bleed demos such as an app shell). */
		flush?: boolean;
	}>(),
	{ column: false, canvas: false, flush: false },
);

reportBlock({ kind: "demo", title: props.title, description: props.description, code: props.code, react: props.react });

const open = ref(false);
const copied = ref(false);
const shown = computed(() => (framework.value === "react" ? props.react : props.code));
const lang = computed(() => (framework.value === "react" ? "React" : "Vue"));
async function copy() {
	if (!shown.value) return;
	try {
		await navigator.clipboard.writeText(shown.value.trim());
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
		<div v-if="shown" class="demo__bar" :class="{ 'is-open': open }">
			<span v-if="open" class="caption demo__lang">{{ lang }}</span>
			<button v-if="open" class="btn btn--tertiary btn--sm" type="button" @click="copy">
				<i :class="copied ? 'ri-check-line' : 'ri-file-copy-line'" aria-hidden="true"></i>{{ copied ? "Copied" : "Copy" }}
			</button>
			<button class="btn btn--tertiary btn--sm" type="button" :aria-expanded="open" @click="open = !open">
				<i class="ri-code-s-slash-line" aria-hidden="true"></i>{{ open ? "Hide code" : "Show code" }}
			</button>
		</div>
		<pre v-if="shown && open" class="demo__code"><code>{{ shown.trim() }}</code></pre>
	</section>
</template>
