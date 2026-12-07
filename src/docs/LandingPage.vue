<script setup lang="ts">
import { computed, ref } from "vue";
import { EcoAuroraBackground, EcoButton, EcoSegmented } from "vue-ecosphere";
import BirdLogo from "./components/BirdLogo.vue";
import ThemeSwitch from "./components/ThemeSwitch.vue";
import { version } from "../../package.json";

const minor = version.split(".").slice(0, 2).join(".");
import DocsSearch from "./components/DocsSearch.vue";
import { FRAMEWORKS, framework, pkgName } from "./framework";

const INSTALL = computed(() => `npm install ${pkgName(framework.value)}`);
const repo = computed(() => FRAMEWORKS.find((f) => f.value === framework.value)!.repo);
const AGENTS = [
	{ key: "claude", label: "Claude Code", command: "/plugin marketplace add bacon-delight/ecosphere-skill" },
	{ key: "codex", label: "Codex · ChatGPT", command: "codex plugin marketplace add bacon-delight/ecosphere-skill" },
	{ key: "mcp", label: "MCP server", command: "https://mcp.ecosphere.dev/mcp" },
];

const copied = ref<string | null>(null);
async function copy(key: string, text: string) {
	try {
		await navigator.clipboard.writeText(text);
		copied.value = key;
		setTimeout(() => (copied.value = null), 1600);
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
				<RouterLink class="btn btn--tertiary btn--sm landing__nav-wide" to="/docs/actions/button">Components</RouterLink>
				<RouterLink class="btn btn--tertiary btn--sm" to="/docs/guide/ai-agents">AI agents</RouterLink>
				<a class="btn btn--tertiary btn--sm" :href="repo">GitHub</a>
				<DocsSearch compact />
				<ThemeSwitch />
			</nav>
		</header>

		<main class="landing__hero">
			<BirdLogo :size="112" class="landing__bird" />
			<p class="eyebrow">Vue 3 and React · Version {{ minor }}</p>
			<h1 class="display-1">Calm interfaces for <em>data-heavy</em> work</h1>
			<p class="subhead">
				A modern, lightweight design system built on minimalism and inspired by Scandinavian architecture.
				Blue on cool slate, with components for the tables, charts and forms that busy applications live in,
				for Vue and for React.
			</p>
			<div class="landing__cta">
				<EcoButton variant="primary" icon-end="arrow-right-line" @click="$router.push('/docs/guide/getting-started')">
					Get started
				</EcoButton>
				<EcoButton @click="$router.push('/docs/actions/button')">Browse components</EcoButton>
			</div>
			<div class="landing__get">
				<EcoSegmented
					v-model="framework"
					:options="FRAMEWORKS.map((f) => ({ label: f.label, value: f.value }))"
					label="Framework"
					tight
				/>
				<div class="landing__install">
					<span>{{ INSTALL }}</span>
					<button
						class="iconbtn iconbtn--sm"
						type="button"
						:aria-label="copied === 'npm' ? 'Copied' : 'Copy install command'"
						@click="copy('npm', INSTALL)"
					>
						<i :class="copied === 'npm' ? 'ri-check-line' : 'ri-file-copy-line'" aria-hidden="true"></i>
					</button>
					<a
						class="iconbtn iconbtn--sm"
						:href="`https://www.npmjs.com/package/${pkgName(framework)}`"
						:aria-label="`${pkgName(framework)} on npm`"
					>
						<i class="ri-npmjs-line" aria-hidden="true"></i>
					</a>
				</div>
			</div>
			<a class="landing__agents-link caption" href="#agents">
				<i class="ri-sparkling-2-line" aria-hidden="true"></i>New: the Ecosphere skill and MCP server for AI coding agents
				<i class="ri-arrow-down-line" aria-hidden="true"></i>
			</a>
		</main>

		<section id="agents" class="landing__agents" aria-labelledby="agents-t">
			<p class="eyebrow">For AI coding agents</p>
			<h2 id="agents-t" class="display-2">Your agent speaks <em>Ecosphere</em></h2>
			<p class="subhead">
				Install the Ecosphere skill in Claude Code, Codex or ChatGPT. Your agent picks the right component,
				writes the real props of the release you run, in Vue or React, and keeps to the tokens and the rules.
				A second skill moves existing apps over from Ant Design or another kit. Cursor, VS Code and other MCP
				clients connect to the Ecosphere MCP server.
			</p>
			<div class="landing__cmds">
				<div v-for="a in AGENTS" :key="a.key" class="landing__cmd">
					<span class="landing__cmd-l caption">{{ a.label }}</span>
					<code>{{ a.command }}</code>
					<button
						class="iconbtn iconbtn--sm"
						type="button"
						:aria-label="copied === a.key ? 'Copied' : `Copy the ${a.label} command`"
						@click="copy(a.key, a.command)"
					>
						<i :class="copied === a.key ? 'ri-check-line' : 'ri-file-copy-line'" aria-hidden="true"></i>
					</button>
				</div>
			</div>
			<div class="landing__cta">
				<EcoButton variant="primary" icon-end="arrow-right-line" @click="$router.push('/docs/guide/ai-agents')">
					Set up your agent
				</EcoButton>
				<EcoButton icon="github-line" href="https://github.com/bacon-delight/ecosphere-skill">Ecosphere skill on GitHub</EcoButton>
				<EcoButton icon="github-line" href="https://github.com/bacon-delight/ecosphere-mcp">MCP server on GitHub</EcoButton>
				<EcoButton variant="tertiary" icon="external-link-line" href="https://www.agensi.io/skills/ecosphere-build-vue-react-ui-with-a-design-system">On Agensi</EcoButton>
			</div>
		</section>

		<footer class="landing__foot caption">
			<span>MIT licensed</span>
			<span>Google Sans · Fraunces · RemixIcon</span>
		</footer>
	</div>
</template>

<style scoped>
/* Tertiary buttons carry 14px of side padding: pull the nav out by that much so "GitHub" lines up
   with the page gutter on the right, as the logo does on the left. */
.landing__nav { margin-right: -6px; flex: 0 0 auto; align-items: center; }
.landing__top { gap: 16px; }
.landing__top .brand { flex: 0 1 auto; min-width: 0; }
/* Narrow screens: the wordmark and four links cannot share one row, so shed in steps. */
@media (max-width: 720px) {
	.landing__top { padding-left: 20px; padding-right: 20px; }
	.landing__top .brand__w em { display: none; }
	.landing__nav { gap: 0; margin-right: -10px; }
	.landing__nav .btn { padding: 0 10px; }
}
@media (max-width: 560px) {
	.landing__nav-wide { display: none; }
}
/* Phones: the bird alone stands for the brand (the name stays for screen readers), so the links
   never run into it. */
@media (max-width: 480px) {
	.landing__top .brand { min-width: 0; }
	.landing__top .brand__w {
		position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden;
		clip: rect(0 0 0 0); white-space: nowrap; border: 0;
	}
	.landing__top { padding-left: 16px; padding-right: 16px; }
}
@media (max-width: 359px) {
	.landing__top .brand__w { display: none; }
}
/* The italic y overhangs its advance width and closes up the word space before "work". */
.landing__hero .display-1 em { padding-right: 0.08em; }
</style>
