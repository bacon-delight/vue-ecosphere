<script setup lang="ts">
import { ref } from "vue";
import { EcoComposer } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const reply = ref("");
const sent = ref<string[]>([]);
const attaches = ref(0);
const when = ref<string | undefined>();

const code = `<EcoComposer v-model="reply" :when="when"
  @send="(text) => sent.push(text)"
  @attach="openFilePicker"
  @schedule="when = 'Sends tomorrow at 09:00'" />`;
const codeReact = `const [reply, setReply] = useState("");
const [sent, setSent] = useState<string[]>([]);
const [when, setWhen] = useState<string>();

<EcoComposer value={reply} onChange={setReply} when={when}
  onSend={(text) => setSent((s) => [...s, text])}
  onAttach={openFilePicker}
  onSchedule={() => setWhen("Sends tomorrow at 09:00")} />`;

const rows = [
	{ name: "v-model", type: "string", default: '""', description: "The draft. Send stays disabled while it is blank." },
	{ name: "placeholder / label", type: "string", default: '"Write your reply" / "Your reply"', description: "Placeholder and accessible name of the textarea." },
	{ name: "when", type: "string", description: "Scheduled send time shown in cwhen." },
	{ name: "attachable / schedulable", type: "boolean", default: "true", description: "Show the attach button / the schedule chevron." },
	{ name: "scheduleOpen", type: "boolean", default: "false", description: "aria-expanded on the chevron while your schedule menu is open." },
	{ name: "clearOnSend", type: "boolean", default: "true", description: "Empty the draft after send." },
	{ name: "sendLabel / attachLabel / scheduleLabel", type: "string", description: "Button text and names." },
	{ name: "disabled", type: "boolean", default: "false", description: "Disable the whole composer." },
	{ name: "@send", type: "(text: string) => void", description: "Send, or Ctrl/⌘+Enter." },
	{ name: "@attach / @schedule", type: "() => void", description: "Attach button / schedule chevron." },
	{ name: "#top / #tools / #schedule", type: "slot", description: "Above the textarea / start of the toolbar / after the send button (for a menu).", react: { name: "top / tools / schedule", type: "ReactNode" } },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Composer"
		summary="Reply composer with attach and split send."
		:components="['EcoComposer']"
	>
		<DemoBlock
			title="Composer"
			description="Write something and press Send (or Ctrl/⌘+Enter). The chevron schedules it."
			:code="code" :react="codeReact"
			column
		>
			<div style="width: 652px; max-width: 100%">
				<EcoComposer
					v-model="reply"
					:when="when"
					@send="(t: string) => sent.push(t)"
					@attach="attaches++"
					@schedule="when = 'Sends tomorrow at 09:00'"
				/>
			</div>
			<p class="caption">
				Sent: <code class="doc-code-inline">{{ JSON.stringify(sent) }}</code> · attach pressed {{ attaches }}×
			</p>
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
