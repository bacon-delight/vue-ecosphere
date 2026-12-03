<script setup lang="ts">
/** Page frame for one docs entry: eyebrow (group), display title, one-line summary, then content. */
import { framework, pkgName } from "../framework";
import { reportPage } from "../ssr";

const props = defineProps<{
	title: string;
	summary?: string;
	group?: string;
	/** Components this page documents, shown as import hints, e.g. ["EcoButton", "EcoSplitButton"]. */
	components?: string[];
}>();

reportPage({ title: props.title, summary: props.summary, components: props.components });
</script>

<template>
	<article>
		<header class="doc-head">
			<p v-if="group" class="eyebrow">{{ group }}</p>
			<h1 class="display-2">{{ title }}</h1>
			<p v-if="summary" class="subhead">{{ summary }}</p>
			<p v-if="components?.length" class="caption" style="margin: 0; color: var(--text-secondary)">
				<code class="doc-code-inline">import { {{ components.join(", ") }} } from "{{ pkgName(framework) }}"</code>
			</p>
		</header>
		<slot />
	</article>
</template>
