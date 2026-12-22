<script setup lang="ts">
import { onMounted, ref } from "vue";
import { EcoThread, type ThreadItem } from "vue-ecosphere";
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
const assistantReact = `<EcoThread
  name="Ask Campus"
  myInitials="AJ"
  messages={messages}
  placeholder="Ask a question"
  pending={pending}
  disabled={!!pending}
  noAttach
  actions={false}
/>

const [pending, setPending] = useState(false); // passed from the start, so the reply is announced
setPending("Reading attendance"); // when a reply is on its way

// messages
[
  { text: "What was the average mark in Class 2-B last term?", mine: true, time: "9:41 AM" },
  { text: "The average mark in Class 2-B was 71.4%.", note: "Based on: Marks · Class 2-B", who: "Campus", time: "9:41 AM" },
  { text: "And how was attendance?", mine: true, time: "9:42 AM" },
]`;

const rows = [
	{ name: "name / hint", type: "string", description: "The other party and their role · organisation, in the header." },
	{ name: "initials / myInitials", type: "string", default: "from name / \"Me\"", description: "Avatar initials for their and your bubbles; a message's own initials win." },
	{ name: "messages", type: "(ThreadMessage | { day })[]", default: "[]", description: "Oldest first. Consecutive messages from one side group into a burst: only the last shows the meta line and avatar. A message's `note` is a muted line under its text." },
	{ name: "status / statusTone / last", type: "string / StatusTone / string", description: "The status bar under the header (th__bar): a badge and muted last-activity text. #status slot overrides the badge.", react: { type: "ReactNode / StatusTone / string", description: "The status bar under the header (th__bar): a badge and muted last-activity text. A string is the badge's text; a node replaces the badge." } },
	{ name: "stacked", type: "boolean", default: "false", description: "One column with name labels, for narrow panes (chat--stacked)." },
	{ name: "tint", type: "boolean", default: "false", description: "Your bubbles in the accent tint with dark ink (chat--tint)." },
	{ name: "noAvatars / stamps", type: "boolean", default: "false", description: "Hide bubble avatars; a timestamp on every message." },
	{ name: "v-model:draft", type: "string", default: '""', description: "The message box. Send is enabled only when it has text; Enter sends, Shift+Enter adds a line." },
	{ name: "placeholder", type: "string", default: '"Message <first name>"', description: "Composer placeholder and accessible name." },
	{ name: "pending", type: "boolean | string", default: "false", description: "A reply on its way: an extra bubble on the other side. A string is its text; true says Working…. Pass it from the start (false until a reply is due), so that the polite live region exists before its text arrives; left out, there is none." },
	{ name: "disabled", type: "boolean", default: "false", description: "Lock the composer: the message box, attach and send are disabled and Enter does nothing." },
	{ name: "noAttach", type: "boolean", default: "false", description: "Hide the attach button." },
	{ name: "actions", type: "boolean", default: "true", description: "Record details and close buttons in the header. #actions slot replaces them.", react: { type: "boolean | ReactNode", description: "Record details and close buttons in the header; false hides them, a node replaces them." } },
	{ name: "height", type: "string", description: "Height of the pane. Omit to size to the parent." },
	{ name: "@send / @attach / @details / @close", type: "event", description: "Send carries the trimmed text and clears the draft." },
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
			description="A note under a reply says where it came from. While the next one is on its way, a pending bubble says what is happening and the composer is locked. Pass pending from the start (false until then): screen readers only reliably announce text added to a live region that is already there."
			:code="assistant"
			:react="assistantReact"
			canvas
		>
			<div style="max-width: 520px; width: 100%">
				<EcoThread name="Ask Campus" my-initials="AJ" :messages="assistantMessages" placeholder="Ask a question" :pending="pending" :disabled="!!pending" no-attach :actions="false" height="440px" />
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
