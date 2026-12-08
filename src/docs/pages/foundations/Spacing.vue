<script setup lang="ts">
import tokens from "../../../lib/tokens.json";
import DocPage from "../../components/DocPage.vue";

interface Token {
	name: string;
	value: string;
	usage: string;
}

const spacing = tokens.spacing.tokens as Token[];
const scale = spacing.filter((t) => /^sp-\d+$/.test(t.name));
const gaps = spacing.filter((t) => /^gap-/.test(t.name));
const layout = spacing.filter((t) => !/^(sp-\d+|gap-)/.test(t.name));
const radius = tokens.radius.tokens as Token[];
const shadow = tokens.shadow.tokens as Token[];
const motion = tokens.motion.tokens as Token[];
const other = tokens.other.tokens as Token[];

const parts = (s: string) => s.split("`").map((text, i) => ({ text, code: i % 2 === 1 }));
</script>

<template>
	<DocPage
		group="Foundations"
		title="Spacing"
		summary="Space, shape, elevation and motion tokens. Component rules write their paddings as literal px; these tokens are for your own layout glue."
	>
		<section class="demo">
			<h2 class="display-3 demo__t">Gaps</h2>
			<p class="body demo__d">gap-inline between controls in a row, gap-card between cards, gap-control above a control row, gap-section between sections.</p>
			<div class="tok-list">
				<div v-for="t in gaps" :key="t.name" class="tok">
					<span class="tok__bar" :style="{ width: `var(--${t.name})` }" aria-hidden="true"></span>
					<code class="doc-code-inline">--{{ t.name }}</code><span class="num tok__v">{{ t.value }}</span>
					<p class="caption tok__u">
						<template v-for="(p, i) in parts(t.usage)" :key="i"><code v-if="p.code" class="doc-code-inline">{{ p.text }}</code><template v-else>{{ p.text }}</template></template>
					</p>
				</div>
			</div>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">Scale</h2>
			<p class="body demo__d">The sp-2 … sp-80 steps.</p>
			<div class="tok-list">
				<div v-for="t in scale" :key="t.name" class="tok">
					<span class="tok__bar" :style="{ width: `var(--${t.name})` }" aria-hidden="true"></span>
					<code class="doc-code-inline">--{{ t.name }}</code><span class="num tok__v">{{ t.value }}</span>
				</div>
			</div>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">Layout constants</h2>
			<p class="body demo__d">Designed at a desktop width of 1280px.</p>
			<div class="tablewrap">
				<table class="table table--compact">
					<thead><tr><th scope="col">Token</th><th scope="col" class="col-num">Value</th><th scope="col">Usage</th></tr></thead>
					<tbody>
						<tr v-for="t in layout" :key="t.name">
							<th scope="row"><code class="doc-code-inline">--{{ t.name }}</code></th>
							<td class="col-num">{{ t.value }}</td>
							<td><template v-for="(p, i) in parts(t.usage)" :key="i"><code v-if="p.code" class="doc-code-inline">{{ p.text }}</code><template v-else>{{ p.text }}</template></template></td>
						</tr>
					</tbody>
				</table>
			</div>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">Radius</h2>
			<p class="body demo__d">An element with a coloured edge bar has no radius on that side.</p>
			<div class="tile-grid">
				<div v-for="t in radius" :key="t.name" class="tile">
					<span class="tile__box" :style="{ borderRadius: `var(--${t.name})` }" aria-hidden="true"></span>
					<code class="doc-code-inline">--{{ t.name }}</code><span class="num tok__v">{{ t.value }}</span>
					<p class="caption tok__u"><template v-for="(p, i) in parts(t.usage)" :key="i"><code v-if="p.code" class="doc-code-inline">{{ p.text }}</code><template v-else>{{ p.text }}</template></template></p>
				</div>
			</div>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">Elevation</h2>
			<p class="body demo__d">A resting card gets el-rest and nothing more — resting cards do not lift on hover.</p>
			<div class="tile-grid">
				<div v-for="t in [...shadow, ...other]" :key="t.name" class="tile">
					<span class="tile__box tile__box--shadow" :style="{ boxShadow: `var(--${t.name})` }" aria-hidden="true"></span>
					<code class="doc-code-inline">--{{ t.name }}</code>
					<p class="caption tok__u"><template v-for="(p, i) in parts(t.usage)" :key="i"><code v-if="p.code" class="doc-code-inline">{{ p.text }}</code><template v-else>{{ p.text }}</template></template></p>
				</div>
			</div>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">Motion</h2>
			<p class="body demo__d">dur-hover for hover and colour, dur-state for panes and overlays, on ease-ui by default and ease-out for a surface that enters or slides. Hover a row to play it.</p>
			<div class="tok-list">
				<div v-for="t in motion" :key="t.name" class="tok tok--motion" :style="t.name.startsWith('dur') ? { '--d': `var(--${t.name})` } : { '--e': `var(--${t.name})` }">
					<span class="tok__track" aria-hidden="true"><span class="tok__dot"></span></span>
					<code class="doc-code-inline">--{{ t.name }}</code><span class="num tok__v">{{ t.value }}</span>
					<p class="caption tok__u"><template v-for="(p, i) in parts(t.usage)" :key="i"><code v-if="p.code" class="doc-code-inline">{{ p.text }}</code><template v-else>{{ p.text }}</template></template></p>
				</div>
			</div>
		</section>
	</DocPage>
</template>

<style scoped>
/* One grid for the whole list (rows are subgrids), so token, value and usage line up down the list. */
.tok-list { display: grid; grid-template-columns: 96px max-content max-content minmax(0, 1fr); gap: 10px 12px; padding: 20px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--r-lg); }
.tok { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; align-items: center; }
.tok > code { justify-self: start; }
/* Phones: four columns of token, value, use and sample do not fit, so each token stacks them. */
@media (max-width: 560px) {
	.tok-list { grid-template-columns: minmax(0, 1fr); padding: 16px; }
	.tok { grid-template-columns: minmax(0, 1fr); gap: 4px; padding-bottom: 10px; border-bottom: 1px solid var(--border); }
	.tok:last-child { padding-bottom: 0; border-bottom: 0; }
}
.tok__bar { display: block; height: 12px; background: var(--accent); border-radius: 3px; max-width: 96px; }
.tok__v { font-size: 12px; color: var(--text-secondary); }
.tok__u { margin: 0; color: var(--text-secondary); }
.tile-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
.tile { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 16px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--r-lg); }
.tile__box { display: block; width: 72px; height: 56px; margin-bottom: 8px; background: var(--accent-tint); border: 1px solid var(--accent-quiet); }
.tile__box--shadow { width: 100%; height: 64px; background: var(--surface); border: 0; border-radius: var(--r-md); margin-bottom: 14px; }
.tok__track { position: relative; display: block; width: 96px; height: 12px; border-radius: 6px; background: var(--surface-sunken); }
.tok__dot { position: absolute; left: 0; top: 0; width: 12px; height: 12px; border-radius: 50%; background: var(--accent);
	transition: transform var(--d, var(--dur-state)) var(--e, var(--ease-ui)); }
.tok--motion:hover .tok__dot { transform: translateX(84px); }
@media (prefers-reduced-motion: reduce) { .tok__dot { transition: none; } }
</style>
