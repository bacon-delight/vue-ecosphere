<script setup lang="ts">
import { ref } from "vue";
import { EcoSplitButton } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const open = ref(false);
const sent = ref(0);

const code = `<EcoSplitButton
  v-model:open="scheduleOpen"
  icon="send-plane-line"
  label="Send"
  menu-label="Schedule send"
  @click="send"
  @menu="toggleScheduleMenu"
/>`;
const codeReact = `const [scheduleOpen, setScheduleOpen] = useState(false);

<EcoSplitButton
  open={scheduleOpen}
  onOpenChange={setScheduleOpen}
  icon="send-plane-line"
  label="Send"
  menuLabel="Schedule send"
  onClick={send}
  onMenu={toggleScheduleMenu}
/>`;

const rows = [
	{ name: "label", type: "string", description: "Main action text; the default slot overrides it.", react: { description: "Main action text; children override it." } },
	{ name: "icon", type: "string", description: "Leading RemixIcon on the main action." },
	{ name: "menuLabel", type: "string", description: "Required. aria-label and tooltip of the caret." },
	{ name: "menuId", type: "string", description: "id of the menu the caret controls (aria-controls)." },
	{ name: "v-model:open", type: "boolean", default: "false", description: "Drives aria-expanded and rotates the chevron. Toggled by the caret." },
	{ name: "disabled", type: "boolean", default: "false", description: "Disables both halves." },
	{ name: "@click", type: "(e: MouseEvent)", description: "The main action was pressed." },
	{ name: "@menu", type: "(e: MouseEvent)", description: "The caret was pressed; open your menu." },
];
</script>

<template>
	<DocPage
		group="Actions"
		title="Split button"
		summary="A primary action with a caret for its alternatives — Send, or Schedule send."
		:components="['EcoSplitButton']"
	>
		<DemoBlock
			title="Send / Schedule send"
			description="From the composer: the main half sends now, the caret opens the schedule choices. Pair the caret with a menu and bind v-model:open to it."
			:code="code"
			:react="codeReact"
		>
			<EcoSplitButton v-model:open="open" icon="send-plane-line" label="Send" menu-label="Schedule send" @click="sent++" />
			<span class="caption" style="color: var(--text-secondary)">Sent {{ sent }} · menu {{ open ? "open" : "closed" }}</span>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
