<script setup lang="ts">
import { ref } from "vue";
import { EcoButton, EcoComposeModal, EcoToaster, useToast } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const open = ref(false);
const to = ref("");
const subject = ref("");
const body = ref("");
const when = ref<string | undefined>();
const lastFormat = ref("");
const toast = useToast();

function send() {
	open.value = false;
	toast.success("Message sent", { description: `To ${to.value}.` });
	to.value = subject.value = body.value = "";
	when.value = undefined;
}

const railOpen = ref(false);
const railTo = ref("grace.kim@example.com");
const railSubject = ref("Re: Replied to your request");
const railBody = ref("");

const code = `<EcoButton variant="primary" icon="edit-line" @click="open = true">New message</EcoButton>

<EcoComposeModal
  v-model:open="open" v-model:to="to" v-model:subject="subject" v-model:body="body"
  :when="when" @send="send" @schedule="when = 'Tomorrow, 09:00'" @format="(k) => …" @discard="…"
/>`;
const codeReact = `const [open, setOpen] = useState(false);
const [to, setTo] = useState("");
const [subject, setSubject] = useState("");
const [body, setBody] = useState("");

<EcoButton variant="primary" icon="edit-line" onClick={() => setOpen(true)}>New message</EcoButton>

<EcoComposeModal
  open={open} onOpenChange={setOpen} to={to} onToChange={setTo}
  subject={subject} onSubjectChange={setSubject} body={body} onBodyChange={setBody}
  when={when} onSend={send} onSchedule={() => setWhen("Tomorrow, 09:00")} onFormat={(k) => …} onDiscard={…}
/>`;

const railCode = `<EcoComposeModal v-model:open="open" to="grace.kim@example.com">
  <template #rail>
    <dl class="kv">…</dl>
  </template>
</EcoComposeModal>`;
const railCodeReact = `<EcoComposeModal open={open} onOpenChange={setOpen} defaultTo="grace.kim@example.com"
  rail={
    <dl className="kv">…</dl>
  }
/>`;

const rows = [
	{ name: "v-model:open", type: "boolean", default: "false", description: "Shows cmodal and cscrim (teleported to body). Escape and × close it; focus is trapped and returns.", react: { description: "Shows cmodal and cscrim (portalled to body). Escape and × close it; focus is trapped and returns. Or defaultOpen, uncontrolled." } },
	{ name: "v-model:to / cc / bcc / subject / body", type: "string", default: '""', description: "The fields. Cc and Bcc rows appear when their toggle is pressed.", react: { name: "to / cc / bcc / subject / body", description: "The fields, each with its onToChange, onCcChange… (or defaultTo, defaultCc… uncontrolled). Cc and Bcc rows appear when their toggle is pressed." } },
	{ name: "title", type: "string", default: '"New message"', description: "cmodal__t." },
	{ name: "sendLabel", type: "string", default: '"Send"', description: "Primary action. Disabled until To and a subject or message are filled (or sendEnabled)." },
	{ name: "schedulable", type: "boolean", default: "true", description: "Shows the split-btn chevron (emits schedule)." },
	{ name: "sendLoading", type: "boolean", default: "false", description: "The send is running: Send shows a spinner and ignores clicks, and ×, Discard and Escape do nothing. Close it yourself on success; clear it on failure so the draft stays." },
	{ name: "when", type: "string", description: "Scheduled time shown in the footer (cwhen)." },
	{ name: "dismissible", type: "boolean", default: "false", description: "Close on a scrim click (off: a stray click should not throw away a draft)." },
	{ name: "#to", type: "slot", description: "Replace the To input (e.g. a recipient picker).", react: { name: "toField", type: "ReactNode" } },
	{ name: "#rail", type: "slot", description: "Record context in the crail side panel (cmodal.has-rail).", react: { name: "rail", type: "ReactNode" } },
	{ name: "@send / @schedule / @attach / @discard / @format / @close", type: "events", description: "send carries { to, cc, bcc, subject, body }; format carries b | i | u | ul | ol | quote | link | clear." },
];
</script>

<template>
	<DocPage
		group="Feedback & overlays"
		title="Compose modal"
		summary="The centred new-message window for long-form composition: To with Cc and Bcc, Subject, the message, formatting, and Send."
		:components="['EcoComposeModal']"
	>
		<DemoBlock
			title="Compose"
			description="Fill in To and a message to enable Send. The font button shows the formatting bar; the chevron schedules."
			:code="code"
			:react="codeReact"
		>
			<EcoButton variant="primary" icon="edit-line" @click="open = true">New message</EcoButton>
			<p v-if="lastFormat" class="caption" style="margin: 0; color: var(--text-secondary)">Last format command: {{ lastFormat }}</p>
			<EcoComposeModal
				v-model:open="open"
				v-model:to="to"
				v-model:subject="subject"
				v-model:body="body"
				:when="when"
				@send="send"
				@schedule="when = 'Tomorrow, 09:00'"
				@format="(k) => (lastFormat = k)"
				@discard="(to = ''), (subject = ''), (body = ''), (when = undefined)"
			/>
		</DemoBlock>

		<DemoBlock title="With a record rail" description="Context about the recipient beside the draft." :code="railCode" :react="railCodeReact">
			<EcoButton icon="reply-line" @click="railOpen = true">Reply to Grace Kim</EcoButton>
			<EcoComposeModal v-model:open="railOpen" v-model:to="railTo" v-model:subject="railSubject" v-model:body="railBody" @send="railOpen = false">
				<template #rail>
					<dl class="kv">
						<dt>Name</dt>
						<dd>Grace Kim</dd>
						<dt>Owner</dt>
						<dd>Alex Jordan</dd>
						<dt>Last reply</dt>
						<dd>Aug 8</dd>
					</dl>
				</template>
			</EcoComposeModal>
		</DemoBlock>

		<EcoToaster />
		<PropsTable :rows="rows" />
	</DocPage>
</template>
