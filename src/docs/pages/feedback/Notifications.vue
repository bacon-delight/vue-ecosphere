<script setup lang="ts">
import { computed, ref } from "vue";
import { EcoNotifications, type EcoNotification, type EcoNotificationTab } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const open = ref(false);
const tab = ref("all");
const items = ref<EcoNotification[]>([
	{ id: 1, kind: "reply", category: "rep", title: "Grace Kim", text: "Replied to your request", date: "Aug 8", unread: true },
	{ id: 2, kind: "reply", category: "rep", title: "Daniel Okafor", text: "Replied to your request", date: "Aug 7", unread: true },
	{ id: 3, kind: "fup", category: "alr", section: "Needs a follow-up", title: "Adam Woods", text: "Idle for 8 days — needs an owner", date: "Aug 8", unread: true },
	{ id: 4, kind: "fup", category: "alr", section: "Needs a follow-up", title: "Elena Petrova", text: "Idle for 9 days — no owner assigned", date: "Aug 7" },
	{ id: 5, kind: "err", category: "alr", section: "Errors", title: "Message could not be delivered", text: "h.cole@example.com bounced. Try another address.", date: "Aug 5", unread: true },
	{ id: 6, kind: "sys", category: "sys", title: "Sync complete", text: "118 new messages synced from sync@example.com", date: "Aug 8" },
	{ id: 7, kind: "sys", category: "sys", title: "Chrome extension updated", text: "Saving records from the directory is faster now.", date: "Aug 2" },
]);

const tabs = computed<EcoNotificationTab[]>(() => [
	{ key: "all", label: "All" },
	{ key: "rep", label: "Replies", count: items.value.filter((n) => n.category === "rep").length },
	{ key: "alr", label: "Alerts", count: items.value.filter((n) => n.category === "alr").length },
	{ key: "sys", label: "System", count: items.value.filter((n) => n.category === "sys").length },
]);

function markAll() {
	items.value = items.value.map((n) => ({ ...n, unread: false }));
}
function read(n: EcoNotification) {
	items.value = items.value.map((x) => (x.id === n.id ? { ...x, unread: false } : x));
}
function reset() {
	items.value = items.value.map((n) => ({ ...n, unread: [1, 2, 3, 5].includes(Number(n.id)) }));
}

const code = `<EcoNotifications v-model:open="open" v-model:tab="tab" :items="items" :tabs="[
  { key: 'all', label: 'All' },
  { key: 'rep', label: 'Replies', count: 2 },
  { key: 'alr', label: 'Alerts', count: 3 },
  { key: 'sys', label: 'System', count: 2 },
]" @mark-all="markAll" @select="openRow" />

// items
{ id: 1, kind: "reply", category: "rep", title: "Grace Kim", text: "Replied to your request", date: "Aug 8", unread: true }
{ id: 3, kind: "fup", category: "alr", section: "Needs a follow-up", title: "Adam Woods", text: "Idle for 8 days — needs an owner", date: "Aug 8", unread: true }
{ id: 5, kind: "err", category: "alr", section: "Errors", title: "Message could not be delivered", … }
{ id: 6, kind: "sys", category: "sys", title: "Sync complete", … }`;
const codeReact = `const [open, setOpen] = useState(false);
const [tab, setTab] = useState("all");

<EcoNotifications open={open} onOpenChange={setOpen} tab={tab} onTabChange={setTab} items={items} tabs={[
  { key: "all", label: "All" },
  { key: "rep", label: "Replies", count: 2 },
  { key: "alr", label: "Alerts", count: 3 },
  { key: "sys", label: "System", count: 2 },
]} onMarkAll={markAll} onSelect={openRow} />

// items
{ id: 1, kind: "reply", category: "rep", title: "Grace Kim", text: "Replied to your request", date: "Aug 8", unread: true }
{ id: 3, kind: "fup", category: "alr", section: "Needs a follow-up", title: "Adam Woods", text: "Idle for 8 days — needs an owner", date: "Aug 8", unread: true }
{ id: 5, kind: "err", category: "alr", section: "Errors", title: "Message could not be delivered", … }
{ id: 6, kind: "sys", category: "sys", title: "Sync complete", … }`;

const rows = [
	{ name: "items", type: "EcoNotification[]", description: "{ id, title, text?, date?, unread?, kind?: 'reply' | 'fup' | 'err' | 'sys', icon?, category?, section? }." },
	{ name: "tabs", type: "EcoNotificationTab[]", default: "[]", description: "{ key, label, count? }. key 'all' groups every row under its category's label; other tabs group by section." },
	{ name: "v-model:open", type: "boolean", default: "false", description: "notif.is-open. The bell toggles it; Escape and an outside click close it." },
	{ name: "v-model:tab", type: "string", default: '"all"', description: "The selected category tab (arrow keys move between tabs)." },
	{ name: "title / markAllLabel / viewAllLabel / bellLabel", type: "string", description: "Header, “Mark all as read”, the footer link (empty hides it) and the bell's accessible name.", react: { description: "Header, “Mark all as read”, the footer link (empty hides it; calls onViewAll) and the bell's accessible name." } },
	{ name: "#trigger", type: "slot { attrs, open, toggle }", description: "Replace the bell icon button.", react: { type: "(scope: { attrs, open, toggle }) => ReactNode", description: "Replace the bell icon button: spread attrs on yours." } },
	{ name: "@select / @mark-all / @view-all", type: "events", description: "A row was clicked; the header link; the footer link." },
];
</script>

<template>
	<DocPage
		group="Feedback & overlays"
		title="Notifications"
		summary="The popover under the bell, with a tab per category and a row per notification."
		:components="['EcoNotifications']"
	>
		<DemoBlock
			title="Notifications"
			description="Open the bell. Switch categories, click a row to mark it read, or mark them all."
			:code="code"
			:react="codeReact"
		>
			<div style="min-height: 620px; width: 100%; display: flex; justify-content: flex-end; align-items: flex-start; gap: 12px">
				<button class="link link--ul" type="button" style="margin-top: 10px" @click="reset">Reset unread</button>
				<EcoNotifications v-model:open="open" v-model:tab="tab" :items="items" :tabs="tabs" @mark-all="markAll" @select="read" />
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
