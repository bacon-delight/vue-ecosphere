<script setup lang="ts">
/**
 * API table for a component: name, type, default, description. Rows are written in Vue's terms
 * (`v-model:open`, `@close`, `#footer`); for React readers they are translated (`open /
 * onOpenChange`, `onClose`, `footer`), with a row's `react` field overriding the translation.
 */
import { computed } from "vue";
import { framework, toReact, type ApiRow } from "../framework";
import { reportBlock } from "../ssr";

const props = defineProps<{
	title?: string;
	rows: ApiRow[];
}>();

reportBlock({ kind: "api", title: props.title ?? "API", rows: props.rows });

const shown = computed(() =>
	framework.value === "react" ? props.rows.map(toReact).filter((r): r is ApiRow => r !== null) : props.rows,
);
</script>

<template>
	<section class="demo">
		<h2 class="display-3 demo__t">{{ title ?? "API" }}</h2>
		<div class="tablewrap">
			<table class="table table--compact props-table">
				<colgroup>
					<col class="pt-name" />
					<col class="pt-type" />
					<col class="pt-default" />
					<col />
				</colgroup>
				<thead>
					<tr>
						<th scope="col">Name</th>
						<th scope="col">Type</th>
						<th scope="col">Default</th>
						<th scope="col">Description</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="r in shown" :key="r.name">
						<td><code class="doc-code-inline">{{ r.name }}</code></td>
						<td :class="{ 'pt-notype': !r.type || r.type === '—' }"><code class="doc-code-inline">{{ r.type }}</code></td>
						<td :class="{ 'pt-nodefault': r.default == null }">{{ r.default ?? "—" }}</td>
						<td>{{ r.description }}</td>
					</tr>
				</tbody>
			</table>
		</div>
	</section>
</template>
