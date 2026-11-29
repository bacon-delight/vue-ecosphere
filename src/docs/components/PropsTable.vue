<script setup lang="ts">
/** API table for a component: name, type, default, description. */
defineProps<{
	title?: string;
	rows: { name: string; type: string; default?: string; description: string }[];
}>();
</script>

<template>
	<section class="demo">
		<h2 class="display-3 demo__t">{{ title ?? "API" }}</h2>
		<div class="tablewrap">
			<table class="table table--compact props-table">
				<thead>
					<tr>
						<th scope="col">Name</th>
						<th scope="col">Type</th>
						<th scope="col">Default</th>
						<th scope="col">Description</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="r in rows" :key="r.name">
						<td><code class="doc-code-inline">{{ r.name }}</code></td>
						<td><code class="doc-code-inline">{{ r.type }}</code></td>
						<td>{{ r.default ?? "—" }}</td>
						<td>{{ r.description }}</td>
					</tr>
				</tbody>
			</table>
		</div>
	</section>
</template>
