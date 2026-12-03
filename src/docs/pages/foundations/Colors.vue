<script setup lang="ts">
import tokens from "../../../lib/tokens.json";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";

interface Token {
	name: string;
	value: string;
	usage: string;
	dark?: string;
}

const darkSetup = `<!-- Always dark -->
<html data-theme="dark">

<!-- Follow the reader's system setting -->
<html data-theme="auto">

// A switch: flip the attribute and remember the choice
document.documentElement.dataset.theme = dark ? "dark" : "default";`;

const GROUPS: { id: string; title: string; note: string; test: (n: string) => boolean }[] = [
	{
		id: "grounds",
		title: "Grounds and lines",
		note: "The page, cards and wells, and the hairlines between them. Never let a border alone separate a control from its ground.",
		test: (n) => /^(app-canvas|surface|border)/.test(n),
	},
	{
		id: "ink",
		title: "Ink",
		note: "Slate. Never set anything a reader must actually read in text-muted.",
		test: (n) => /^text-(primary|secondary|muted|disabled)$/.test(n),
	},
	{
		id: "accent",
		title: "Accent",
		note: "One blue family. brand-violet names are kept for compatibility and hold blue; brand-violet-tint is the one selection fill.",
		test: (n) => /^(accent|brand-violet|text-on-accent|text-accent)/.test(n),
	},
	{
		id: "status",
		title: "Status",
		note: "The only colours outside the blue family. They reach the screen only through badge, score, toast and notice.",
		test: (n) => /^(success|warning|danger|info)/.test(n),
	},
	{
		id: "ramp",
		title: "Data ramp",
		note: "The six-step chart ramp, light to dark blue, bound inline as the Stat card binds it.",
		test: (n) => /^p[0-5]$/.test(n),
	},
	{
		id: "cat",
		title: "Categorical",
		note: "Blues taken in order from cat-1 (the accent), alternating dark and light, with a slate last.",
		test: (n) => /^cat-\d$/.test(n),
	},
	{
		id: "score",
		title: "Scores",
		note: "sc-1 (best) to sc-6, each with a -t tint and a -b border.",
		test: (n) => /^sc-\d/.test(n),
	},
	{
		id: "veils",
		title: "Veils",
		note: "Translucent values that cannot be derived from a solid token. Each tracks a solid by hand: change the solid, change these with it.",
		test: (n) => /^(veil|scrim|ink-plate|tint-today)$/.test(n),
	},
];

const all = (tokens.color.tokens as Token[]).slice();
const groups = GROUPS.map((g) => ({ ...g, tokens: all.filter((t) => g.test(t.name)) }));
const rest = all.filter((t) => !GROUPS.some((g) => g.test(t.name)));
if (rest.length) groups.push({ id: "other", title: "Other", note: "", test: () => true, tokens: rest });

/** Split a usage note on backticks so `code` spans render as code. */
const parts = (s: string) => s.split("`").map((text, i) => ({ text, code: i % 2 === 1 }));
</script>

<template>
	<DocPage
		group="Foundations"
		title="Colors"
		summary="Blue on cool slate. Blue carries every accent, selection and chart; the grounds and inks are slate; green, orange and red appear only as status. Reach for a token, never a raw hex."
	>
		<section v-for="g in groups" :key="g.id" class="demo">
			<h2 class="display-3 demo__t">{{ g.title }}</h2>
			<p v-if="g.note" class="body demo__d">{{ g.note }}</p>
			<div class="sw-grid">
				<div v-for="t in g.tokens" :key="t.name" class="sw">
					<span class="sw__chip" :style="{ background: `var(--${t.name})` }" aria-hidden="true"></span>
					<div class="sw__b">
						<p class="sw__n"><code class="doc-code-inline">--{{ t.name }}</code></p>
						<p class="sw__v num">{{ t.value }}<template v-if="t.dark"> · dark {{ t.dark }}</template></p>
						<p class="sw__u caption">
							<template v-for="(p, i) in parts(t.usage)" :key="i"
								><code v-if="p.code" class="doc-code-inline">{{ p.text }}</code><template v-else>{{ p.text }}</template></template
							>
						</p>
					</div>
				</div>
			</div>
		</section>

		<DemoBlock
			title="Dark theme"
			description="Every colour token has a dark value. Set data-theme on the root element: dark always, or auto to follow the reader's system setting. Components need nothing else, because they paint only with tokens. The switch in this site's top bar does exactly this."
			:code="darkSetup"
			:react="darkSetup"
		>
			<p class="body" style="margin: 0">
				Leave data-theme off (or set it to default) for the light theme. The chips above show each token in the theme you are viewing.
			</p>
		</DemoBlock>
	</DocPage>
</template>

<style scoped>
.sw-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; }
.sw { display: flex; flex-direction: column; border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface); overflow: hidden; }
.sw__chip { display: block; height: 64px; border-bottom: 1px solid var(--border); }
.sw__b { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 4px; }
.sw__n, .sw__v, .sw__u { margin: 0; }
.sw__v { font-size: 12px; color: var(--text-secondary); }
.sw__u { color: var(--text-secondary); }
/* The token name heads the card: flush with the hex below it, no chip. */
.sw__n .doc-code-inline { padding: 0; background: none; font-weight: 600; }
/* Inline code in the 12px caption: sized to the caption so it doesn't open up the line spacing. */
.sw__u .doc-code-inline { font-size: 11px; line-height: 1; padding: 1px 4px; }
</style>
