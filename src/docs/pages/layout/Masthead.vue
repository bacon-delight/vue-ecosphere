<script setup lang="ts">
import { ref } from "vue";
import { EcoMasthead, EcoPageHeader } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const box = ref<HTMLElement | null>(null);

const scrolling = `<!-- At the top of a page that scrolls the document: the stylesheet's scroll timeline does it all -->
<EcoMasthead eyebrow="Academic year 2026–27 · term 2" title="Ridgeview Public School" />

<!-- Inside a scrolling pane: point it at the scroller -->
<div ref="pane" style="height: 320px; overflow: auto">
  <EcoMasthead :scroller="pane" eyebrow="Academic year 2026–27 · term 2" title="Ridgeview Public School" />
  …
</div>`;
const scrollingReact = `{/* At the top of a page that scrolls the document: the stylesheet's scroll timeline does it all */}
<EcoMasthead eyebrow="Academic year 2026–27 · term 2" title="Ridgeview Public School" />

{/* Inside a scrolling pane: point it at the scroller, kept in state so the masthead sees it */}
const [pane, setPane] = useState<HTMLDivElement | null>(null);

<div ref={setPane} style={{ height: 320, overflow: "auto" }}>
  <EcoMasthead scroller={pane} eyebrow="Academic year 2026–27 · term 2" title="Ridgeview Public School" />
  …
</div>`;

const states = `<!-- rest and tight pin a state, so a static preview does not follow the page scroll -->
<EcoMasthead rest eyebrow="Academic year 2026–27 · term 2" title="Ridgeview Public School" />
<EcoMasthead tight title="Ridgeview Public School" />
<EcoMasthead rest eyebrow="Academic year 2026–27 · term 2" title="Sri Ramakrishna Vidyamandir Senior Secondary" />`;
const statesReact = `{/* rest and tight pin a state, so a static preview does not follow the page scroll */}
<EcoMasthead rest eyebrow="Academic year 2026–27 · term 2" title="Ridgeview Public School" />
<EcoMasthead tight title="Ridgeview Public School" />
<EcoMasthead rest eyebrow="Academic year 2026–27 · term 2" title="Sri Ramakrishna Vidyamandir Senior Secondary" />`;

const rows = [
	{ name: "title", type: "string", description: "The institution's name. Truncates with an ellipsis rather than wrapping. #title slot overrides it.", react: { type: "ReactNode", description: "The institution's name: text or a node. Truncates with an ellipsis rather than wrapping." } },
	{ name: "eyebrow", type: "string", description: "Year and term, and nothing else: it is the first thing to disappear. #eyebrow slot overrides it.", react: { type: "ReactNode", description: "Year and term, and nothing else: it is the first thing to disappear. Text or a node." } },
	{ name: "as", type: '"h1" | "h2" | "p"', default: '"h1"', description: "Element for the name." },
	{ name: "scroller", type: "HTMLElement | string | null", default: "null", description: "The scrolling element (or a selector) when the page scrolls inside a pane. The component then drives the stylesheet's keyframes from that scroll position." },
	{ name: "tight", type: "boolean", default: "false", description: "Pin the tightened navbar state." },
	{ name: "rest", type: "boolean", default: "false", description: "Pin the tall at-rest state, so a static preview does not tighten as the page scrolls." },
	{ name: "default", type: "slot", description: "Content beside the name, inside mast__in.", react: { name: "children", type: "ReactNode" } },
];
</script>

<template>
	<DocPage
		group="Layout"
		title="Masthead"
		summary="The institution's name where a topbar would be, tall at rest and tightening into a navbar as the page scrolls."
		:components="['EcoMasthead']"
	>
		<DemoBlock
			title="Tightening on scroll"
			description="Scroll the pane. Over the first 96px the eyebrow collapses, the padding closes and the name drops to 16px. Page titles and actions belong in a PageHeader below it, inside the scroll."
			:code="scrolling"
			:react="scrollingReact"
			flush
		>
			<div ref="box" style="height: 320px; overflow: auto; width: 100%; background: var(--app-canvas)">
				<EcoMasthead :scroller="box" eyebrow="Academic year 2026–27 · term 2" title="Ridgeview Public School" />
				<div style="padding: 0 var(--page-x) 480px">
					<EcoPageHeader
						eyebrow="Institution setup"
						title="Classes, sections and rooms"
						description="Everything downstream reads from here — the timetable validator, the registers, the report-card template and what guardians see in their app."
					/>
				</div>
			</div>
		</DemoBlock>

		<DemoBlock title="States" description="At rest; the same header after 96px; a name longer than the header." :code="states" :react="statesReact" column canvas>
			<EcoMasthead rest eyebrow="Academic year 2026–27 · term 2" title="Ridgeview Public School" style="position: static" />
			<EcoMasthead tight title="Ridgeview Public School" style="position: static" />
			<div style="max-width: 420px">
				<EcoMasthead rest eyebrow="Academic year 2026–27 · term 2" title="Sri Ramakrishna Vidyamandir Senior Secondary" style="position: static" />
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
