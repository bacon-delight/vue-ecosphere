<script setup lang="ts">
import { EcoCard, EcoPageGrid, EcoSection } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const note = "margin: 8px 0 0; font-size: 13px; line-height: 1.5; color: var(--text-secondary)";

const two = `<EcoPageGrid layout="2">
  <EcoCard><p class="eyebrow">Enrolment</p><p>916 students across 34 sections.</p></EcoCard>
  <EcoCard><p class="eyebrow">Staff</p><p>68 teaching, 22 support.</p></EcoCard>
</EcoPageGrid>`;
const twoReact = `<EcoPageGrid layout="2">
  <EcoCard><p className="eyebrow">Enrolment</p><p>916 students across 34 sections.</p></EcoCard>
  <EcoCard><p className="eyebrow">Staff</p><p>68 teaching, 22 support.</p></EcoCard>
</EcoPageGrid>`;

const three = `<EcoPageGrid layout="3">
  <EcoCard><p class="eyebrow">Classes</p><p>12</p></EcoCard>
  <EcoCard><p class="eyebrow">Sections</p><p>34</p></EcoCard>
  <EcoCard><p class="eyebrow">Rooms</p><p>34</p></EcoCard>
</EcoPageGrid>`;
const threeReact = `<EcoPageGrid layout="3">
  <EcoCard><p className="eyebrow">Classes</p><p>12</p></EcoCard>
  <EcoCard><p className="eyebrow">Sections</p><p>34</p></EcoCard>
  <EcoCard><p className="eyebrow">Rooms</p><p>34</p></EcoCard>
</EcoPageGrid>`;

const rail = `<EcoPageGrid layout="rail">
  <EcoCard><p class="eyebrow">Body</p><p>The working column: a table, a register, a timetable.</p></EcoCard>
  <EcoCard><p class="eyebrow">Rail</p><p>Summary, activity, whatever is read but not edited.</p></EcoCard>
</EcoPageGrid>`;
const railReact = `<EcoPageGrid layout="rail">
  <EcoCard><p className="eyebrow">Body</p><p>The working column: a table, a register, a timetable.</p></EcoCard>
  <EcoCard><p className="eyebrow">Rail</p><p>Summary, activity, whatever is read but not edited.</p></EcoCard>
</EcoPageGrid>`;

const studio = `<EcoPageGrid layout="studio">
  <EcoCard><p class="eyebrow">Sources</p>…</EcoCard>
  <EcoCard><p class="eyebrow">Paper</p>…</EcoCard>
  <EcoCard><p class="eyebrow">Inspector</p>…</EcoCard>
</EcoPageGrid>`;
const studioReact = `<EcoPageGrid layout="studio">
  <EcoCard><p className="eyebrow">Sources</p>…</EcoCard>
  <EcoCard><p className="eyebrow">Paper</p>…</EcoCard>
  <EcoCard><p className="eyebrow">Inspector</p>…</EcoCard>
</EcoPageGrid>`;

const section = `<EcoSection title="Rooms and capacity">
  <template #action>
    <button class="link" type="button">All 34 rooms <i class="ri-arrow-right-line" aria-hidden="true"></i></button>
  </template>
  <div class="crow">
    <span class="badge badge--success"><span class="badge__dot"></span>28 mapped</span>
    <span class="badge badge--warning"><span class="badge__dot"></span>6 unassigned</span>
    <span class="cline" style="flex: 1; max-width: 260px">
      <span class="bar"><span style="width: 82%"></span></span>
      <span class="num">82%</span>
    </span>
  </div>
</EcoSection>`;
const sectionReact = `<EcoSection
  title="Rooms and capacity"
  action={<button className="link" type="button">All 34 rooms <i className="ri-arrow-right-line" aria-hidden="true"></i></button>}
>
  <div className="crow">
    <span className="badge badge--success"><span className="badge__dot"></span>28 mapped</span>
    <span className="badge badge--warning"><span className="badge__dot"></span>6 unassigned</span>
    <span className="cline" style={{ flex: 1, maxWidth: 260 }}>
      <span className="bar"><span style={{ width: "82%" }}></span></span>
      <span className="num">82%</span>
    </span>
  </div>
</EcoSection>`;

const rows = [
	{ name: "layout", type: '"2" | "3" | "rail" | "studio"', default: '"2"', description: "cg--2 and cg--3 auto-fit cards; cg--rail is a body beside a fixed --rail-w rail; cg--studio is three panes. All stack at 1240px." },
	{ name: "tag", type: "string", default: '"div"', description: "Element to render.", react: { type: "ElementType" } },
	{ name: "EcoSection title", type: "string", description: "Display-face heading at 15px (csec__t); #title slot overrides it.", react: { type: "ReactNode", description: "Display-face heading at 15px (csec__t): text or a node." } },
	{ name: "EcoSection #action", type: "slot", description: "One link or control opposite the heading.", react: { name: "EcoSection action", type: "ReactNode" } },
	{ name: "EcoSection as / tag", type: "string", default: '"h3" / "section"', description: "Heading level and wrapper element.", react: { type: '"h2" | "h3" | "h4" / ElementType' } },
];
</script>

<template>
	<DocPage
		group="Layout"
		title="Page grid"
		summary="The four column shapes an ERP screen needs, and the section header that separates them."
		:components="['EcoPageGrid', 'EcoSection']"
	>
		<DemoBlock title="Two-up" description="Auto-fit grids reflow on their own and need no breakpoint." :code="two" :react="twoReact" column canvas>
			<EcoPageGrid layout="2">
				<EcoCard><p class="eyebrow">Enrolment</p><p :style="note">916 students across 34 sections.</p></EcoCard>
				<EcoCard><p class="eyebrow">Staff</p><p :style="note">68 teaching, 22 support.</p></EcoCard>
			</EcoPageGrid>
		</DemoBlock>

		<DemoBlock title="Three-up" :code="three" :react="threeReact" column canvas>
			<EcoPageGrid layout="3">
				<EcoCard><p class="eyebrow">Classes</p><p :style="note">12</p></EcoCard>
				<EcoCard><p class="eyebrow">Sections</p><p :style="note">34</p></EcoCard>
				<EcoCard><p class="eyebrow">Rooms</p><p :style="note">34</p></EcoCard>
			</EcoPageGrid>
		</DemoBlock>

		<DemoBlock
			title="Body and a fixed rail"
			description="Something edited on the left and summarised on the right. A rail that narrows into a thin column is worse than one that becomes a row underneath, so it stacks."
			:code="rail"
			:react="railReact"
			column
			canvas
		>
			<EcoPageGrid layout="rail">
				<EcoCard><p class="eyebrow">Body</p><p :style="note">The working column: a table, a register, a timetable.</p></EcoCard>
				<EcoCard><p class="eyebrow">Rail</p><p :style="note">Summary, activity, whatever is read but not edited.</p></EcoCard>
			</EcoPageGrid>
		</DemoBlock>

		<DemoBlock title="Studio" description="A fixed source list, a fluid middle, a fixed inspector." :code="studio" :react="studioReact" column canvas>
			<EcoPageGrid layout="studio">
				<EcoCard><p class="eyebrow">Sources</p><p :style="note">Question bank, past papers.</p></EcoCard>
				<EcoCard><p class="eyebrow">Paper</p><p :style="note">The paper being set.</p></EcoCard>
				<EcoCard><p class="eyebrow">Inspector</p><p :style="note">Marks, section, difficulty.</p></EcoCard>
			</EcoPageGrid>
		</DemoBlock>

		<DemoBlock title="Section" description="The section below the fold: a heading with one link or control opposite it." :code="section" :react="sectionReact" column canvas>
			<EcoSection title="Rooms and capacity" style="margin-top: 0">
				<template #action>
					<button class="link" type="button">All 34 rooms <i class="ri-arrow-right-line" aria-hidden="true"></i></button>
				</template>
				<div class="crow">
					<span class="badge badge--success"><span class="badge__dot"></span>28 mapped</span>
					<span class="badge badge--warning"><span class="badge__dot"></span>6 unassigned</span>
					<span class="cline" style="flex: 1; max-width: 260px">
						<span class="bar"><span style="width: 82%"></span></span>
						<span class="num" style="font-size: 12px; color: var(--text-muted)">82%</span>
					</span>
				</div>
			</EcoSection>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
