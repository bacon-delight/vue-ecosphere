<script setup lang="ts">
import { EcoTimeline } from "vue-ecosphere";
import type { EcoTimelineGroup, EcoTrailStage } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const groups: EcoTimelineGroup[] = [
	{
		when: "Jun 2023 – Present · 3 yrs 2 mos",
		tile: "v4",
		title: "Version 4",
		heading: "Generally available",
		entries: [
			{ title: "4.12 — regional failover", span: "Jul 2024 – Present · 2 yrs 1 mo", meta: ["Stable", "All regions"], description: "Traffic now drains to the nearest healthy region without a manual cutover." },
			{ title: "4.0 — first release", span: "Jun 2023 – Aug 2023 · 3 mos", meta: ["Superseded", "eu-west-1"], description: "Initial cut, single region, behind a flag for the first six weeks." },
		],
	},
];

const trail: EcoTrailStage[] = [
	{ title: "Supplier catalogue", status: { label: "Source page", tone: "neutral" }, meta: ["spring-catalogue.pdf", "Page 14", "Row 22"], body: ['Listed as "Hex bolt M8 × 40, zinc plated, box of 100" at £12.40 a box.'], link: { label: "Open the source page", href: "#source-page" } },
	{ title: "Extracted price", status: { label: "Matched", tone: "success" }, values: [{ term: "Price", detail: "£12.40" }, { term: "Unit", detail: "Box of 100" }, { term: "Product code", detail: "HB-M8-40" }], link: { label: "Inspect the extraction", href: "#extraction" } },
	{ title: "Review", status: { label: "Up 4.2%", tone: "warning" }, body: ["The current list has £11.90. The rise is inside the 5% tolerance, so it was accepted without a reviewer."], link: { label: "Open the review record", href: "#review" } },
	{ title: "Price list", status: { label: "Published", tone: "accent" }, body: ["Live on the trade price list since 18 Nov at 09:40."], link: { label: "View the price list", href: "#price-list" } },
];

const trailMiss: EcoTrailStage[] = [
	{ title: "Supplier catalogue", status: { label: "Source page", tone: "neutral" }, meta: ["spring-catalogue.pdf", "Page 31"], link: { label: "Open the source page", href: "#source-page-31" } },
	{
		title: "Extracted price",
		status: { label: "Not assessed", tone: "quiet" },
		body: [
			"The price column on page 31 is blank for this product, so no price was taken from the catalogue.",
			"Prices seen elsewhere in the file are listed for context. They are not checked against this product and are left out of the totals.",
		],
		values: [{ term: "Page 9", detail: "£3.10 · bag of 50" }, { term: "Page 44", detail: "£5.80 · bag of 100" }],
	},
	{ title: "Price list", status: { label: "Not published", tone: "neutral" }, body: ["The current list keeps £2.95 until a price is entered by hand."], link: { label: "View the price list", href: "#price-list" } },
];

const code = `<EcoTimeline :groups="[{
  when: 'Jun 2023 – Present · 3 yrs 2 mos',
  tile: 'v4',
  title: 'Version 4',
  heading: 'Generally available',
  entries: [
    { title: '4.12 — regional failover', span: 'Jul 2024 – Present · 2 yrs 1 mo',
      meta: ['Stable', 'All regions'],
      description: 'Traffic now drains to the nearest healthy region without a manual cutover.' },
    { title: '4.0 — first release', span: 'Jun 2023 – Aug 2023 · 3 mos',
      meta: ['Superseded', 'eu-west-1'],
      description: 'Initial cut, single region, behind a flag for the first six weeks.' },
  ],
}]" />`;
const codeReact = `<EcoTimeline
  groups={[{
    when: "Jun 2023 – Present · 3 yrs 2 mos",
    tile: "v4",
    title: "Version 4",
    heading: "Generally available",
    entries: [
      { title: "4.12 — regional failover", span: "Jul 2024 – Present · 2 yrs 1 mo",
        meta: ["Stable", "All regions"],
        description: "Traffic now drains to the nearest healthy region without a manual cutover." },
      { title: "4.0 — first release", span: "Jun 2023 – Aug 2023 · 3 mos",
        meta: ["Superseded", "eu-west-1"],
        description: "Initial cut, single region, behind a flag for the first six weeks." },
    ],
  }]}
/>`;

const trailCode = `<EcoTimeline
  variant="trail"
  label="Evidence for the price of a hex bolt, M8 × 40, box of 100"
  :stages="[
    { title: 'Supplier catalogue', status: { label: 'Source page', tone: 'neutral' },
      meta: ['spring-catalogue.pdf', 'Page 14', 'Row 22'],
      body: ['Listed as \\'Hex bolt M8 × 40, zinc plated, box of 100\\' at £12.40 a box.'],
      link: { label: 'Open the source page', href: '#source-page' } },
    { title: 'Extracted price', status: { label: 'Matched', tone: 'success' },
      values: [{ term: 'Price', detail: '£12.40' }, { term: 'Unit', detail: 'Box of 100' }],
      link: { label: 'Inspect the extraction', href: '#extraction' } },
    // …
  ]"
/>`;
const trailCodeReact = `<EcoTimeline
  variant="trail"
  label="Evidence for the price of a hex bolt, M8 × 40, box of 100"
  stages={[
    { title: "Supplier catalogue", status: { label: "Source page", tone: "neutral" },
      meta: ["spring-catalogue.pdf", "Page 14", "Row 22"],
      body: ['Listed as "Hex bolt M8 × 40, zinc plated, box of 100" at £12.40 a box.'],
      link: { label: "Open the source page", href: "#source-page" } },
    { title: "Extracted price", status: { label: "Matched", tone: "success" },
      values: [{ term: "Price", detail: "£12.40" }, { term: "Unit", detail: "Box of 100" }],
      link: { label: "Inspect the extraction", href: "#extraction" } },
    // …
  ]}
/>`;

const props = [
	{ name: "variant", type: '"group" | "trail"', default: '"group"', description: "Dated groups with nested entries, or an evidence trail (ol.tl.tl--trail)." },
	{ name: "groups", type: "EcoTimelineGroup[]", description: "when, tile, title (tl__co), heading (tl__h), entries: { title, span, meta[], description }." },
	{ name: "stages", type: "EcoTrailStage[]", description: "Trail stages, source first: title, status badge, meta[], body[], values (kv), link. Leave the link out when there is nothing to open." },
	{ name: "label", type: "string", description: "Trail: names what is traced (“Evidence for the price of …”)." },
	{ name: "level", type: "2 | 3 | 4 | 5", default: "3", description: "Trail: heading level of each stage name." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Timeline"
		summary="A dated group with a tile, a heading pair and nested entries under a running rule — or an evidence trail from source to use."
		:components="['EcoTimeline']"
	>
		<DemoBlock title="Group" description="The group date on top spans its children, so nested entries repeat only their own span." :code="code" :react="codeReact" column>
			<EcoTimeline :groups="groups" />
		</DemoBlock>

		<DemoBlock
			title="Evidence trail"
			description="Answers “where did this number come from?” for one value. Every dot is the same hollow ring: order here is cause and effect, not recency."
			:code="trailCode" :react="trailCodeReact"
			column
		>
			<div style="max-width: 640px"><EcoTimeline variant="trail" label="Evidence for the price of a hex bolt, M8 × 40, box of 100" :stages="trail" /></div>
		</DemoBlock>

		<DemoBlock title="Evidence trail with a stage not assessed" description="Say why in the stage body, and that nearby values were not checked." column>
			<div style="max-width: 640px"><EcoTimeline variant="trail" label="Evidence for the price of a wall plug, 8 mm, bag of 50" :stages="trailMiss" /></div>
		</DemoBlock>

		<PropsTable :rows="props" />
	</DocPage>
</template>
