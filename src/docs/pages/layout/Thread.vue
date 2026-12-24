<script setup lang="ts">
import { onMounted, ref } from "vue";
import {
	EcoTable,
	EcoThread,
	EcoToaster,
	useToast,
	type EcoTableColumn,
	type EcoTableRow,
	type ThreadAttachment,
	type ThreadItem,
	type ThreadMessage,
} from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const messages = ref<ThreadItem[]>([
	{ day: "Today" },
	{ text: "Hey — did you get a chance to look at the warehouse credentials?", time: "9:41 AM" },
	{ text: "Yes. They're 14 months old and auto-renewal was never switched on for that host.", mine: true, initials: "AJ", time: "9:44 AM" },
	{ text: "Can we rotate them in the next maintenance window? Nothing downstream should notice, but I'd rather not do it unwatched.", mine: true, initials: "AJ", time: "9:44 AM" },
	{ text: "Thursday after 4 works on my end, or most mornings before 9.", time: "10:02 AM" },
	{ text: "One thing — the warehouse still reads through the old connection pool. We should drain that first.", time: "10:03 AM" },
	{ text: "Thursday it is. I'll drain the pool first so nothing downstream notices.", mine: true, initials: "AJ", time: "10:10 AM" },
]);

function send(text: string) {
	messages.value.push({ text, mine: true, initials: "AJ", time: "Now" });
}

const short: ThreadItem[] = [
	{ text: "Hey — did you get a chance to look at the warehouse credentials?", time: "9:41 AM" },
	{ text: "Yes. They're 14 months old and auto-renewal was never switched on.", mine: true, initials: "AJ", time: "9:44 AM" },
	{ text: "Can we rotate them in the next maintenance window?", mine: true, initials: "AJ", time: "9:44 AM" },
];

const code = `<EcoThread
  name="Kiara Casmer"
  hint="Senior Product Designer · Northwind"
  my-initials="AJ"
  :messages="messages"
  height="640px"
  @send="(text) => messages.push({ text, mine: true, time: 'Now' })"
/>

// messages
[
  { day: "Today" },
  { text: "Hey — did you get a chance to look at the warehouse credentials?", time: "9:41 AM" },
  { text: "Yes. They're 14 months old and auto-renewal was never switched on for that host.", mine: true, time: "9:44 AM" },
  …
]`;
const codeReact = `<EcoThread
  name="Kiara Casmer"
  hint="Senior Product Designer · Northwind"
  myInitials="AJ"
  messages={messages}
  height="640px"
  onSend={(text) => setMessages((m) => [...m, { text, mine: true, time: "Now" }])}
/>

// messages
[
  { day: "Today" },
  { text: "Hey — did you get a chance to look at the warehouse credentials?", time: "9:41 AM" },
  { text: "Yes. They're 14 months old and auto-renewal was never switched on for that host.", mine: true, time: "9:44 AM" },
  …
]`;

const status = `<EcoThread
  name="Kiara Casmer"
  hint="Senior Product Designer · Northwind"
  status="Replied"
  status-tone="success"
  last="Last reply 2:20 PM"
  stacked
  tint
  :messages="messages"
/>`;
const statusReact = `<EcoThread
  name="Kiara Casmer"
  hint="Senior Product Designer · Northwind"
  status="Replied"
  statusTone="success"
  last="Last reply 2:20 PM"
  stacked
  tint
  messages={messages}
/>`;

const assistantMessages: ThreadItem[] = [
	{ text: "What was the average mark in Class 2-B last term?", mine: true, initials: "AJ", time: "9:41 AM" },
	{ text: "The average mark in Class 2-B was 71.4%.", note: "Based on: Marks · Class 2-B", who: "Campus", time: "9:41 AM" },
	{ text: "And how was attendance?", mine: true, initials: "AJ", time: "9:42 AM" },
];

// Starts false, so the live region is on the page before its text arrives.
const pending = ref<boolean | string>(false);
onMounted(() => (pending.value = "Reading attendance"));

const assistant = `<EcoThread
  name="Ask Campus"
  my-initials="AJ"
  :messages="messages"
  placeholder="Ask a question"
  :pending="pending"
  :disabled="!!pending"
  no-attach
  :actions="false"
/>

const pending = ref(false); // passed from the start, so the reply is announced
pending.value = "Reading attendance"; // when a reply is on its way

// messages
[
  { text: "What was the average mark in Class 2-B last term?", mine: true, time: "9:41 AM" },
  { text: "The average mark in Class 2-B was 71.4%.", note: "Based on: Marks · Class 2-B", who: "Campus", time: "9:41 AM" },
  { text: "And how was attendance?", mine: true, time: "9:42 AM" },
]`;
const assistantReact = `// Not in react-ecosphere yet: a message's note and the pending, disabled
// and noAttach props are vue-ecosphere only for now.`;

const richMessages: ThreadItem[] = [
	{ text: "Who were the top three in Class 10 last term?", mine: true, initials: "AJ", time: "9:41 AM" },
	{ id: "top", text: "Here are the top three.", rich: true, note: "Based on: Marks · Class 10", who: "Campus", time: "9:41 AM" },
];
const richColumns: EcoTableColumn[] = [
	{ key: "rank", label: "Rank", numeric: true },
	{ key: "student", label: "Student" },
	{ key: "section", label: "Section" },
	{ key: "percent", label: "Percent", numeric: true },
];
const tables: Record<string, EcoTableRow[]> = {
	top: [
		{ id: 1, rank: 1, student: "Meera Nair", section: "10-A", percent: "94.2%" },
		{ id: 2, rank: 2, student: "Rohan Das", section: "10-C", percent: "92.8%" },
		{ id: 3, rank: 3, student: "Sana Iqbal", section: "10-B", percent: "91.5%" },
	],
};
const rowsFor = (message: ThreadMessage) => tables[String(message.id)] ?? [];
const richReact = `// Not in react-ecosphere yet.`;

const richCode = `<EcoThread name="Ask Campus" :messages="messages" placeholder="Ask a question" no-attach :actions="false">
  <template #rich="{ message }">
    <EcoTable compact caption="Top three in Class 10" :columns="columns" :rows="tables[message.id]" />
  </template>
</EcoThread>

// messages
[
  { text: "Who were the top three in Class 10 last term?", mine: true },
  { id: "top", text: "Here are the top three.", rich: true, note: "Based on: Marks · Class 10", who: "Campus" },
]`;

const toast = useToast();
const fileMessages = ref<ThreadItem[]>([{ text: "Send me the statement and a photo of the receipt.", time: "9:41 AM" }]);
const attachments = ref<ThreadAttachment[]>([]);
let fileId = 0;

function attach(files?: File[]) {
	for (const { name, size } of files ?? []) {
		const id = String(++fileId);
		attachments.value.push({ id, name, size, state: "uploading" });
		// Stands in for your upload.
		setTimeout(() => {
			const file = attachments.value.find((a) => a.id === id);
			if (file) file.state = "ready";
		}, 900);
	}
}
function drop(id: string) {
	attachments.value = attachments.value.filter((a) => a.id !== id);
}
function reject() {
	toast.warning("Some files were not added", { description: "Up to three PDFs or images." });
}
function sendFiles(text: string) {
	const files = attachments.value.map(({ id, name, size }) => ({ id, name, size }));
	fileMessages.value.push({ text, mine: true, initials: "AJ", time: "Now", files });
	attachments.value = [];
}

const fileCode = `import { ref } from "vue";
import { EcoThread, EcoToaster, useToast, type ThreadAttachment, type ThreadItem } from "vue-ecosphere";

const toast = useToast();
const messages = ref<ThreadItem[]>([]);
const attachments = ref<ThreadAttachment[]>([]); // passed from the start, so files can be added

function attach(files?: File[]) {
  for (const file of files ?? []) {
    const id = crypto.randomUUID();
    attachments.value.push({ id, name: file.name, size: file.size, state: "uploading" });
    upload(id, file); // yours: set the entry's state to "ready", or "failed" with an error
  }
}
function send(text: string) {
  const files = attachments.value.map(({ id, name, size }) => ({ id, name, size }));
  messages.value.push({ text, mine: true, files });
  attachments.value = [];
}

<EcoThread
  name="Kiara Casmer"
  :messages="messages"
  :attachments="attachments"
  accept="application/pdf,image/jpeg,image/png,image/webp"
  :max-files="3"
  @attach="attach"
  @remove="(id) => (attachments = attachments.filter((a) => a.id !== id))"
  @reject="toast.warning('Some files were not added', { description: 'Up to three PDFs or images.' })"
  @send="send"
/>
<EcoToaster />`;
const fileReact = `// Not in react-ecosphere yet.`;

const rows = [
	{ name: "name / hint", type: "string", description: "The other party and their role · organisation, in the header." },
	{ name: "initials / myInitials", type: "string", default: "from name / \"Me\"", description: "Avatar initials for their and your bubbles; a message's own initials win." },
	{ name: "messages", type: "(ThreadMessage | { day })[]", default: "[]", description: "Oldest first. Consecutive messages from one side group into a burst: only the last shows the meta line and avatar. A message's `note` is a muted line under its text; `rich` adds the #rich slot's content under the text; `files` ({ id, name, size? }) are chips under the text, or alone when there is no text.", react: { description: "Oldest first. Consecutive messages from one side group into a burst: only the last shows the meta line and avatar. A message's note, rich and files are not yet in react-ecosphere." } },
	{ name: "status / statusTone / last", type: "string / StatusTone / string", description: "The status bar under the header (th__bar): a badge and muted last-activity text. #status slot overrides the badge.", react: { type: "ReactNode / StatusTone / string", description: "The status bar under the header (th__bar): a badge and muted last-activity text. A string is the badge's text; a node replaces the badge." } },
	{ name: "stacked", type: "boolean", default: "false", description: "One column with name labels, for narrow panes (chat--stacked)." },
	{ name: "tint", type: "boolean", default: "false", description: "Your bubbles in the accent tint with dark ink (chat--tint)." },
	{ name: "noAvatars / stamps", type: "boolean", default: "false", description: "Hide bubble avatars; a timestamp on every message." },
	{ name: "v-model:draft", type: "string", default: '""', description: "The message box. Send is enabled only when it has text; Enter sends, Shift+Enter adds a line." },
	{ name: "placeholder", type: "string", default: '"Message <first name>"', description: "Composer placeholder and accessible name." },
	{ name: "pending", type: "boolean | string", default: "false", description: "A reply on its way: an extra bubble on the other side. A string is its text; true says Working…. Pass it from the start (false until a reply is due), so that the polite live region exists before its text arrives; left out, there is none. An empty string counts as true.", react: false as const },
	{ name: "disabled", type: "boolean", default: "false", description: "Lock the composer: the message box, attach and send are disabled and Enter does nothing.", react: false as const },
	{ name: "noAttach", type: "boolean", default: "false", description: "Hide the attach button and take no dropped or pasted files.", react: false as const },
	{ name: "attachments", type: "ThreadAttachment[]", description: "Files waiting in the message box ({ id, name, size?, state?, error? }, state uploading, ready or failed). Passing it, empty included, turns files on: the picker, a drop anywhere on the conversation and a paste of a file. A paste with plain text, HTML and a picture, as from a spreadsheet, stays a text paste. A #composer of your own does its own adding. Send waits while one is uploading or failed.", react: false as const },
	{ name: "accept / maxFiles", type: "string / number", description: "Which files may be added with attachments: a native accept list, and the most the message box holds, those already in it included. Neither is set by default.", react: false as const },
	{ name: "actions", type: "boolean", default: "true", description: "Record details and close buttons in the header. #actions slot replaces them.", react: { type: "boolean | ReactNode", description: "Record details and close buttons in the header; false hides them, a node replaces them." } },
	{ name: "height", type: "string", description: "Height of the pane. Omit to size to the parent." },
	{ name: "@send / @details / @close", type: "event", description: "Send carries the trimmed text and clears the draft." },
	{ name: "@attach", type: "event", description: "Without attachments, a bare event. With it, carries the chosen files, filtered.", react: { description: "The attach button was pressed. A bare event." } },
	{ name: "@reject", type: "event", description: "The files refused by accept or maxFiles.", react: false as const },
	{ name: "@open-file", type: "event", description: "A file under a message was pressed; carries that file.", react: false as const },
	{ name: "@remove", type: "event", description: "A file in the message box was removed; carries its id. The app removes it from the list.", react: false as const },
	{ name: "#rich", type: "slot { message }", description: "Content under the text of a message marked rich, at the pane's width. A rich message with an empty text has no text bubble. A new one taller than the pane is shown from its first line, and the view is kept in place while content changes size, until the reader scrolls.", react: false as const },
	{ name: "default / #composer", type: "slot", description: "Replace the message list or the message box.", react: { name: "children / composer", type: "ReactNode" } },
];
</script>

<template>
	<DocPage
		group="Layout"
		title="Thread"
		summary="A chat-style conversation: the other party on the left in the sunken surface, you on the right in the accent."
		:components="['EcoThread']"
	>
		<DemoBlock
			title="Conversation"
			description="The side does the work, so nobody has to read a label to know who spoke. Type a message and press Enter."
			:code="code"
			:react="codeReact"
			canvas
		>
			<div style="max-width: 696px; width: 100%">
				<EcoThread name="Kiara Casmer" hint="Senior Product Designer · Northwind" my-initials="AJ" :messages="messages" height="640px" @send="send" />
			</div>
		</DemoBlock>

		<DemoBlock
			title="Status bar, stacked and tinted"
			description="Stacked puts every message in one column with a name label; tint makes your bubbles quieter beside long replies."
			:code="status"
			:react="statusReact"
			canvas
		>
			<div style="max-width: 520px; width: 100%">
				<EcoThread
					name="Kiara Casmer"
					hint="Senior Product Designer · Northwind"
					status="Replied"
					status-tone="success"
					last="Last reply 2:20 PM"
					stacked
					tint
					my-initials="AJ"
					:messages="short"
					height="440px"
				/>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Assistant reply with a source note and a pending state"
			description="A note under a reply says where it came from. While the next one is on its way, a pending bubble says what is happening and the composer is locked. Pass pending from the start (false until then): screen readers only reliably announce text added to a live region that is already there. Vue only for now: not yet in react-ecosphere."
			:code="assistant"
			:react="assistantReact"
			canvas
		>
			<div style="max-width: 520px; width: 100%">
				<EcoThread name="Ask Campus" my-initials="AJ" :messages="assistantMessages" placeholder="Ask a question" :pending="pending" :disabled="!!pending" no-attach :actions="false" height="440px" />
			</div>
		</DemoBlock>

		<DemoBlock
			title="Rich content under a message"
			description="A table or chart sits under the text and uses the pane's width. The #rich slot is only called for messages marked rich; look the content up by message.id. Vue only for now: not yet in react-ecosphere."
			:code="richCode"
			:react="richReact"
			canvas
		>
			<div style="max-width: 600px; width: 100%">
				<EcoThread name="Ask Campus" my-initials="AJ" :messages="richMessages" placeholder="Ask a question" no-attach :actions="false" height="480px">
					<template #rich="{ message }">
						<EcoTable compact caption="Top three in Class 10" :columns="richColumns" :rows="rowsFor(message)" />
					</template>
				</EcoThread>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Files with a message"
			description="With attachments, the attach button opens a file picker, and files can be dropped anywhere on the conversation or pasted in the message box. The thread only hands you the files and draws what you say about them; this demo uploads nothing. It takes up to three PDFs or images. Vue only for now: not yet in react-ecosphere."
			:code="fileCode"
			:react="fileReact"
			canvas
		>
			<div style="max-width: 520px; width: 100%">
				<EcoThread
					name="Kiara Casmer"
					my-initials="AJ"
					:messages="fileMessages"
					:attachments="attachments"
					accept="application/pdf,image/jpeg,image/png,image/webp"
					:max-files="3"
					:actions="false"
					height="440px"
					@attach="attach"
					@remove="drop"
					@reject="reject"
					@send="sendFiles"
				/>
				<EcoToaster />
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
