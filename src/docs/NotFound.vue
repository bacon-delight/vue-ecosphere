<script setup lang="ts">
import { EcoEmptyState } from "vue-ecosphere";
</script>

<template>
	<main class="notfound">
		<EcoEmptyState
			icon="compass-3-line"
			title="This page isn't here"
			text="The address may be mistyped, or the page has moved. The docs list every component."
			action-label="Go to the docs"
			action-icon="arrow-right-line"
			as="h2"
			@action="$router.push('/docs/guide/getting-started')"
		/>
		<p class="caption"><RouterLink to="/">Ecosphere home</RouterLink></p>
	</main>
</template>

<style scoped>
.notfound { min-height: 100vh; display: grid; place-content: center; justify-items: center; gap: 16px; padding: 24px; }
</style>
