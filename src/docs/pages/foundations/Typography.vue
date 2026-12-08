<script setup lang="ts">
import tokens from "../../../lib/tokens.json";
import DocPage from "../../components/DocPage.vue";

const families = tokens.type.families as Record<string, string>;
const faces = [
	{ role: "Display", face: "Fraunces", token: "--font-display", key: "display", use: "display-1/2/3 and nothing else" },
	{ role: "UI", face: "Google Sans", token: "--font-ui", key: "ui", use: "every label, control, body and subhead" },
	{ role: "Figures", face: "Google Sans", token: "--font-num", key: "num", use: "every number, at any size" },
];
</script>

<template>
	<DocPage
		group="Foundations"
		title="Typography"
		summary="Two faces and a third slot for figures. Never set font-family yourself — the three tokens are the whole vocabulary."
	>
		<section class="demo">
			<h2 class="display-3 demo__t">Faces</h2>
			<p class="body demo__d">One face for headings, one for everything else, and a token for figures that points at the UI face.</p>
			<div class="tablewrap">
				<table class="table table--compact">
					<thead><tr><th scope="col">Role</th><th scope="col">Face</th><th scope="col">Token</th><th scope="col">Used for</th></tr></thead>
					<tbody>
						<tr v-for="f in faces" :key="f.key">
							<th scope="row">{{ f.role }}</th>
							<td :style="{ fontFamily: families[f.key] }">{{ f.face }}</td>
							<td><code class="doc-code-inline">{{ f.token }}</code></td>
							<td>{{ f.use }}</td>
						</tr>
					</tbody>
				</table>
			</div>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">Scale</h2>
			<p class="body demo__d">Optical sizing is on for the display face, so a bigger heading is never also a heavier one, and tracking eases toward neutral as size drops.</p>
			<div class="demo__stage demo__stage--col" style="border-radius: var(--r-lg)">
				<dl class="spec">
					<dt>display-1<br />40 / 44</dt><dd><p class="display-1">Numbers are not headings</p></dd>
					<dt>display-2<br />28 / 32</dt><dd><p class="display-2">Numbers are not headings</p></dd>
					<dt>display-3<br />20 / 25</dt><dd><p class="display-3">Numbers are not headings</p></dd>
					<dt>subhead<br />15 / 24</dt><dd><p class="subhead">The line that pairs beneath a heading. It stays on the UI face and carries the explanation the heading had to leave out.</p></dd>
					<dt>body<br />14 / 23</dt><dd><p class="body">Running text. Fourteen pixels at 1.62 gives about 72 characters a line, which is where reading speed peaks for this measure.</p></dd>
					<dt>body-sm<br />13 / 21</dt><dd><p class="body-sm">The secondary size, for supporting text inside a dense component — a row preview, a card footnote.</p></dd>
					<dt>caption<br />12 / 17</dt><dd><p class="caption">Meta and timestamps. Muted ink, never bold.</p></dd>
					<dt>eyebrow<br />10.5 / 10.5</dt><dd><p class="eyebrow">Section label</p></dd>
				</dl>
			</div>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">Heading and subheader pairing</h2>
			<p class="body demo__d">Keep display-1 for a page with one idea — an empty state, a landing panel; a view that needs two of them needs two views.</p>
			<div class="demo__stage demo__stage--col" style="border-radius: var(--r-lg)">
				<div class="two">
					<div>
						<p class="eyebrow" style="margin-bottom: 10px">Eyebrow → display → subhead</p>
						<p class="eyebrow">Quarterly review</p>
						<h2 class="display-2" style="margin-top: 7px">Every request closed, in one place</h2>
						<p class="subhead">The full three-tier pairing. Use it once at the top of a page and nowhere else on it.</p>
					</div>
					<div>
						<p class="eyebrow" style="margin-bottom: 10px">Display → subhead</p>
						<h2 class="display-2">Nothing here <em>yet</em></h2>
						<p class="subhead">Two tiers is the default. One <code>em</code> carries the accent; the rest stays in primary ink.</p>
					</div>
					<div>
						<p class="eyebrow" style="margin-bottom: 10px">Display-3 → body</p>
						<h3 class="display-3">Retention policy</h3>
						<p class="body" style="margin-top: 5px">At section level the heading drops to display-3 and the line beneath it is body, not subhead — a subhead under a small heading makes the two compete.</p>
					</div>
				</div>
			</div>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">Figures</h2>
			<p class="body demo__d">Never set a number in the display face, at any size, and keep tabular figures so a changing value cannot shift what sits beside it. num is the base; num--xl (44px), num--lg (30px) and num--sm (18px) are the heading-scale sizes.</p>
			<div class="demo__stage demo__stage--col" style="border-radius: var(--r-lg)">
				<div class="two">
					<div>
						<p class="eyebrow" style="margin-bottom: 12px">Figure with a unit</p>
						<p class="figure"><span class="num num--xl">1,284</span><span class="num__unit">requests</span></p>
						<p class="caption" style="margin-top: 8px">The unit rides the baseline at a third of the figure's size, in muted ink.</p>
						<div class="rule"></div>
						<p class="eyebrow" style="margin-bottom: 12px">Figure with a delta</p>
						<p class="stat__value"><span class="stat__n num--lg">98.6%</span><span class="stat__delta"><i class="ri-arrow-up-line" aria-hidden="true"></i>2.4 pts</span></p>
						<p class="caption" style="margin-top: 8px">The delta is the only place a figure takes a status colour.</p>
					</div>
					<div>
						<p class="eyebrow" style="margin-bottom: 12px">Why figures leave the display face</p>
						<p class="body-sm" style="margin-bottom: 14px">Fraunces sets a lining figure with real stroke contrast. At display size that reads as editorial — a magazine number, not a measurement. The UI face keeps it instrumental, and tabular spacing stops it shifting its neighbours as it changes.</p>
						<div class="yn">
							<div class="yn__c">
								<p class="yn__h yn__h--do"><i class="ri-check-line" aria-hidden="true"></i>Do</p>
								<p class="figure"><span class="num num--lg">248</span><span class="num__unit">open</span></p>
							</div>
							<div class="yn__c">
								<p class="yn__h yn__h--no"><i class="ri-close-line" aria-hidden="true"></i>Don't</p>
								<p style="margin: 0; font-family: var(--font-display); font-size: 30px; line-height: 1.05; letter-spacing: -0.025em">248 <span style="font-size: 14px; color: var(--text-muted)">open</span></p>
							</div>
						</div>
						<p class="caption" style="margin-top: 12px">Same size, same colour. The only difference is the face.</p>
					</div>
				</div>
			</div>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">Mixing faces</h2>
			<p class="body demo__d">A heading keeps its figures on the UI face and carries at most one accent.</p>
			<div class="demo__stage demo__stage--col" style="border-radius: var(--r-lg)">
				<div class="yn">
					<div class="yn__c">
						<p class="yn__h yn__h--do"><i class="ri-check-line" aria-hidden="true"></i>A figure inside a heading stays on the UI face</p>
						<h3 class="display-3"><span class="num num--sm" style="font-size: 20px">14</span> requests need an owner</h3>
					</div>
					<div class="yn__c">
						<p class="yn__h yn__h--no"><i class="ri-close-line" aria-hidden="true"></i>Not the heading face throughout</p>
						<h3 class="display-3" style="font-variant-numeric: normal">14 requests need an owner</h3>
					</div>
					<div class="yn__c">
						<p class="yn__h yn__h--do"><i class="ri-check-line" aria-hidden="true"></i>One accent per heading</p>
						<h3 class="display-3">Nothing here <em>yet</em></h3>
					</div>
					<div class="yn__c">
						<p class="yn__h yn__h--no"><i class="ri-close-line" aria-hidden="true"></i>Not three</p>
						<h3 class="display-3"><em>Nothing</em> here <em>yet</em>, <em>really</em></h3>
					</div>
				</div>
			</div>
		</section>
	</DocPage>
</template>

<style scoped>
/* Specimen layout helpers, copied from the artifact's Type preview (docs-only, not components). */
.spec { display: grid; grid-template-columns: 104px minmax(0, 1fr); gap: 14px 20px; align-items: baseline; margin: 0; }
.spec dt { margin: 0; font: 400 11px/1.5 var(--font-num); color: var(--text-muted); font-variant-numeric: tabular-nums; }
.spec dd { margin: 0; min-width: 0; }
.spec p { margin: 0; overflow-wrap: anywhere; }
/* Phones: a 40px specimen does not fit beside its label, so the label sits above it. */
@media (max-width: 560px) {
	.spec { grid-template-columns: minmax(0, 1fr); gap: 4px 0; }
	.spec dd { margin-bottom: 12px; }
}
/* width: an auto-fit grid as a column-flex item otherwise sizes its rows at near-zero width. */
.two, .yn { width: 100%; }
.rule { height: 1px; background: var(--border); margin: 20px 0; }
.two { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)); gap: 22px; }
.yn { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 18px; }
.yn__c { padding: 16px 18px; border: 1px solid var(--border); border-radius: var(--r-md); }
.yn__h { display: flex; align-items: flex-start; gap: 7px; margin: 0 0 12px; font: 500 11px/1.35 var(--font-ui); letter-spacing: 0.1em; text-transform: uppercase; }
.yn__h--do { color: var(--success); }
.yn__h--no { color: var(--text-danger); }
</style>
