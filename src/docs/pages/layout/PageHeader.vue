<script setup lang="ts">
import { EcoButton, EcoPageHeader } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const full = `<EcoPageHeader
  eyebrow="Institution setup"
  title="Classes, sections and rooms"
  description="Everything downstream reads from here — the timetable validator, the registers, the report-card template and what guardians see in their app."
>
  <template #actions>
    <EcoButton variant="tertiary">Import from CSV</EcoButton>
    <EcoButton>Add a section</EcoButton>
    <EcoButton variant="primary" icon="add-line">New class</EcoButton>
  </template>
</EcoPageHeader>`;
const fullReact = `<EcoPageHeader
  eyebrow="Institution setup"
  title="Classes, sections and rooms"
  description="Everything downstream reads from here — the timetable validator, the registers, the report-card template and what guardians see in their app."
  actions={
    <>
      <EcoButton variant="tertiary">Import from CSV</EcoButton>
      <EcoButton>Add a section</EcoButton>
      <EcoButton variant="primary" icon="add-line">New class</EcoButton>
    </>
  }
/>`;

const scoped = `<EcoPageHeader eyebrow="Admissions" title="Applicants">
  <template #actions>
    <!-- a scope control goes ahead of the buttons -->
    <div class="cycsel">
      <button class="cycbtn" type="button" aria-expanded="false">
        <span class="cycbtn__k">Cycle</span><span>2027–28</span>
        <svg class="cycbtn__c" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
    </div>
    <EcoButton variant="primary">Record an enquiry</EcoButton>
  </template>
</EcoPageHeader>`;
const scopedReact = `<EcoPageHeader
  eyebrow="Admissions"
  title="Applicants"
  actions={
    <>
      {/* a scope control goes ahead of the buttons */}
      <div className="cycsel">
        <button className="cycbtn" type="button" aria-expanded="false">
          <span className="cycbtn__k">Cycle</span><span>2027–28</span>
          <svg className="cycbtn__c" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
      </div>
      <EcoButton variant="primary">Record an enquiry</EcoButton>
    </>
  }
/>`;

const rows = [
	{ name: "title", type: "string", description: "Display face at 25px (ptitle). #title slot overrides it.", react: { type: "ReactNode", description: "Display face at 25px (ptitle): text or a node." } },
	{ name: "eyebrow", type: "string", description: "Small caps label above the title.", react: { type: "ReactNode" } },
	{ name: "description", type: "string", react: { type: "ReactNode" }, description: "One sentence, capped at 64ch: say what depends on this screen. Leave it off when the title is self-evident." },
	{ name: "as", type: '"h1" | "h2" | "h3"', default: '"h2"', description: "Heading level of the title." },
	{ name: "#actions", type: "slot", description: "One primary and the rest secondary or tertiary; they wrap rather than compress.", react: { name: "actions", type: "ReactNode" } },
];
</script>

<template>
	<DocPage
		group="Layout"
		title="Page header"
		summary="Eyebrow, title, one sentence of what the screen governs, and the actions on the same baseline."
		:components="['EcoPageHeader']"
	>
		<DemoBlock title="With a subtitle and three actions" description="Keep one primary: the act the screen exists for." :code="full" :react="fullReact" column canvas>
			<EcoPageHeader
				eyebrow="Institution setup"
				title="Classes, sections and rooms"
				description="Everything downstream reads from here — the timetable validator, the registers, the report-card template and what guardians see in their app."
			>
				<template #actions>
					<EcoButton variant="tertiary">Import from CSV</EcoButton>
					<EcoButton>Add a section</EcoButton>
					<EcoButton variant="primary" icon="add-line">New class</EcoButton>
				</template>
			</EcoPageHeader>
		</DemoBlock>

		<DemoBlock title="Title only, scoped by a cycle" description="A scope control belongs in the header, ahead of the buttons." :code="scoped" :react="scopedReact" column canvas>
			<EcoPageHeader eyebrow="Admissions" title="Applicants">
				<template #actions>
					<div class="cycsel">
						<button class="cycbtn" type="button" aria-expanded="false">
							<span class="cycbtn__k">Cycle</span><span>2027–28</span>
							<svg class="cycbtn__c" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
						</button>
					</div>
					<EcoButton variant="primary">Record an enquiry</EcoButton>
				</template>
			</EcoPageHeader>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
