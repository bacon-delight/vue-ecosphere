<script setup lang="ts">
import { ref } from "vue";
import { EcoLeaderRow } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const section = ref("9B");

const ranked = `<EcoLeaderRow :rank="1" top initials="MR" name="Meera Raghavan" hint="Grade 9-B · 98.4% attendance" />
<EcoLeaderRow :rank="2" initials="KS" name="Kabir Sharma" hint="Grade 9-A · 97.9%" />
<EcoLeaderRow :rank="3" initials="AI" name="Ananya Iyer" hint="Grade 10-C · 97.1%" />`;
const rankedReact = `<EcoLeaderRow rank={1} top initials="MR" name="Meera Raghavan" hint="Grade 9-B · 98.4% attendance" />
<EcoLeaderRow rank={2} initials="KS" name="Kabir Sharma" hint="Grade 9-A · 97.9%" />
<EcoLeaderRow rank={3} initials="AI" name="Ananya Iyer" hint="Grade 10-C · 97.1%" />`;

const badged = `<EcoLeaderRow initials="NS" name="Nilesh Shah" hint="Aarav · absent · SMS + app" :status="{ label: 'Queued', tone: 'accent' }" />
<EcoLeaderRow initials="FQ" name="Farah Qureshi" hint="Zoya · late · app only" :status="{ label: 'Delivered', tone: 'success' }" />
<EcoLeaderRow initials="DM" name="Deepa Menon" hint="Rohan · absent · SMS" :status="{ label: 'No number', tone: 'warning' }" />`;
const badgedReact = `<EcoLeaderRow initials="NS" name="Nilesh Shah" hint="Aarav · absent · SMS + app" status={{ label: "Queued", tone: "accent" }} />
<EcoLeaderRow initials="FQ" name="Farah Qureshi" hint="Zoya · late · app only" status={{ label: "Delivered", tone: "success" }} />
<EcoLeaderRow initials="DM" name="Deepa Menon" hint="Rohan · absent · SMS" status={{ label: "No number", tone: "warning" }} />`;

const choices = `<EcoLeaderRow selectable :selected="section === '9B'" initials="GR" name="Grade 9 · section B"
  hint="42 students · R. Menon" @click="section = '9B'" />
<EcoLeaderRow selectable :selected="section === '9C'" initials="GR" name="Grade 9 · section C"
  hint="41 students · P. Nair" @click="section = '9C'" />`;
const choicesReact = `const [section, setSection] = useState("9B");

<EcoLeaderRow selectable selected={section === "9B"} initials="GR" name="Grade 9 · section B"
  hint="42 students · R. Menon" onClick={() => setSection("9B")} />
<EcoLeaderRow selectable selected={section === "9C"} initials="GR" name="Grade 9 · section C"
  hint="41 students · P. Nair" onClick={() => setSection("9C")} />`;

const props = [
	{ name: "name", type: "string", description: "The row’s name." },
	{ name: "hint", type: "string", description: "Why this row is in this list. One line; it truncates." },
	{ name: "initials", type: "string", description: "Small avatar. The #avatar slot overrides it.", react: { description: "Small avatar. The avatar prop (ReactNode) overrides it." } },
	{ name: "rank", type: "number | string", description: "Position in a fixed 20px column. Leave it out when the list is not ranked." },
	{ name: "top", type: "boolean", default: "false", description: "First place: the numeral takes the accent (lbr--top)." },
	{ name: "status", type: "EcoDataBadge", description: "State badge at the end; or the #badge slot.", react: { description: "State badge at the end; or the badge prop (ReactNode)." } },
	{ name: "selectable / selected", type: "boolean", default: "false", description: "Render as a button (lbrl) in a rail that selects what the body shows; selected takes the violet tint." },
	{ name: "@click", type: "(event) => void", description: "Selectable rows only." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Leader row"
		summary="The compact row a rail is made of: position, avatar, a name with one line of why it is here, and its state."
		:components="['EcoLeaderRow']"
	>
		<DemoBlock title="Ranked" description="Only the leader’s numeral is coloured: a whole highlighted row in a list of ten says less." :code="ranked" :react="rankedReact" column>
			<div style="max-width: 460px">
				<EcoLeaderRow :rank="1" top initials="MR" name="Meera Raghavan" hint="Grade 9-B · 98.4% attendance" />
				<EcoLeaderRow :rank="2" initials="KS" name="Kabir Sharma" hint="Grade 9-A · 97.9%" />
				<EcoLeaderRow :rank="3" initials="AI" name="Ananya Iyer" hint="Grade 10-C · 97.1%" />
			</div>
		</DemoBlock>

		<DemoBlock title="Unranked, with a state badge" :code="badged" :react="badgedReact" column>
			<div style="max-width: 520px">
				<EcoLeaderRow initials="NS" name="Nilesh Shah" hint="Aarav · absent · SMS + app" :status="{ label: 'Queued', tone: 'accent' }" />
				<EcoLeaderRow initials="FQ" name="Farah Qureshi" hint="Zoya · late · app only" :status="{ label: 'Delivered', tone: 'success' }" />
				<EcoLeaderRow initials="DM" name="Deepa Menon" hint="Rohan · absent · SMS" :status="{ label: 'No number', tone: 'warning' }" />
			</div>
		</DemoBlock>

		<DemoBlock title="As a list of choices" description="Click a row: the selected one takes --brand-violet-tint, the system’s selection fill." :code="choices" :react="choicesReact" column>
			<div style="max-width: 380px">
				<EcoLeaderRow selectable :selected="section === '9B'" initials="GR" name="Grade 9 · section B" hint="42 students · R. Menon" @click="section = '9B'" />
				<EcoLeaderRow selectable :selected="section === '9C'" initials="GR" name="Grade 9 · section C" hint="41 students · P. Nair" @click="section = '9C'" />
			</div>
		</DemoBlock>

		<PropsTable :rows="props" />
	</DocPage>
</template>
