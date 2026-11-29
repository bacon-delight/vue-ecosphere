<script setup lang="ts">
import { ref } from "vue";
import { EcoAuroraBackground, EcoButton } from "vue-ecosphere";
import BirdLogo from "./components/BirdLogo.vue";

const copied = ref(false);
async function copyInstall() {
	try {
		await navigator.clipboard.writeText("npm install vue-ecosphere");
		copied.value = true;
		setTimeout(() => (copied.value = false), 1600);
	} catch {
		/* clipboard blocked: the command is visible anyway */
	}
}
</script>

<template>
	<div class="landing">
		<EcoAuroraBackground />
		<header class="landing__top">
			<span class="brand">
				<BirdLogo :size="28" />
				<span class="brand__w">Ecosphere <em>Design System</em></span>
			</span>
			<nav class="landing__nav" aria-label="Site">
				<RouterLink class="btn btn--tertiary btn--sm" to="/docs/guide/getting-started">Docs</RouterLink>
				<RouterLink class="btn btn--tertiary btn--sm" to="/docs/actions/button">Components</RouterLink>
				<a class="btn btn--tertiary btn--sm" href="https://github.com/bacon-delight/vue-ecosphere">GitHub</a>
			</nav>
		</header>

		<main class="landing__hero">
			<BirdLogo :size="112" class="landing__bird" />
			<p class="eyebrow">Vue 3 · Version 1.0</p>
			<h1 class="display-1">Calm interfaces for <em>data-heavy</em> work</h1>
			<p class="subhead">
				A modern, lightweight design system built on minimalism and inspired by Scandinavian architecture.
				Blue on cool slate, with components for the tables, charts and forms that busy applications live in.
			</p>
			<div class="landing__cta">
				<EcoButton variant="primary" icon-end="arrow-right-line" @click="$router.push('/docs/guide/getting-started')">
					Get started
				</EcoButton>
				<EcoButton @click="$router.push('/docs/actions/button')">Browse components</EcoButton>
			</div>
			<div class="landing__install">
				<span>npm install vue-ecosphere</span>
				<button
					class="iconbtn iconbtn--sm"
					type="button"
					:aria-label="copied ? 'Copied' : 'Copy install command'"
					@click="copyInstall"
				>
					<i :class="copied ? 'ri-check-line' : 'ri-file-copy-line'" aria-hidden="true"></i>
				</button>
			</div>
		</main>

		<footer class="landing__foot caption">
			<span>MIT licensed</span>
			<span>Google Sans · Fraunces · RemixIcon</span>
		</footer>
	</div>
</template>

<style scoped>
/* Tertiary buttons carry 14px of side padding: pull the nav out by that much so "GitHub" lines up
   with the page gutter on the right, as the logo does on the left. */
.landing__nav { margin-right: -14px; }
/* The italic y overhangs its advance width and closes up the word space before "work". */
.landing__hero .display-1 em { padding-right: 0.08em; }
</style>
