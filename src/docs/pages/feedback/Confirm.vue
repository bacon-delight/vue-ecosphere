<script setup lang="ts">
import { ref } from "vue";
import { EcoButton, EcoConfirmHost, EcoToaster, useConfirm, useToast } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const confirm = useConfirm();
const toast = useToast();
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const archived = ref<boolean | null>(null);
async function archive() {
	archived.value = await confirm({
		title: "Archive 12 requests?",
		text: "They leave the open list and stop sending reminders. You can restore them from Archived.",
		confirmLabel: "Archive requests",
	});
}

const deleted = ref(false);
async function removeReport() {
	const ok = await confirm({
		title: "Delete this report?",
		text: "It disappears for everyone it was shared with. This cannot be undone.",
		confirmLabel: "Delete report",
		cancelLabel: "Keep it",
		danger: true,
		onConfirm: () => wait(1500),
	});
	if (ok) {
		deleted.value = true;
		toast.success("Report deleted");
	}
}

let attempts = 0;
async function revoke() {
	attempts = 0;
	const ok = await confirm({
		title: "Revoke Grace Kim’s access?",
		text: "She is signed out everywhere and loses access to 4 workspaces at once.",
		confirmLabel: "Revoke access",
		danger: true,
		onConfirm: async () => {
			await wait(1200);
			if (++attempts === 1) {
				toast.danger("Access was not revoked", {
					description: "The directory did not answer. Nothing changed — try again.",
				});
				throw new Error("directory timeout");
			}
		},
	});
	if (ok) toast.success("Access revoked");
}

const askCode = `<!-- once, near the app root -->
<EcoConfirmHost />

<script setup lang="ts">
import { useConfirm } from "vue-ecosphere";
const confirm = useConfirm();

async function archive() {
  const ok = await confirm({
    title: "Archive 12 requests?",
    text: "They leave the open list and stop sending reminders. You can restore them from Archived.",
    confirmLabel: "Archive requests",
  });
  if (ok) await api.archive(ids);
}
<` + `/script>`;
const askCodeReact = `// once, near the app root
<EcoConfirmHost />

// anywhere: a component, an event handler, a plain module
import { useConfirm } from "react-ecosphere";
const confirm = useConfirm();

async function archive() {
  const ok = await confirm({
    title: "Archive 12 requests?",
    text: "They leave the open list and stop sending reminders. You can restore them from Archived.",
    confirmLabel: "Archive requests",
  });
  if (ok) await api.archive(ids);
}`;

const asyncCode = `const ok = await confirm({
  title: "Delete this report?",
  text: "It disappears for everyone it was shared with. This cannot be undone.",
  confirmLabel: "Delete report",
  cancelLabel: "Keep it",
  danger: true,
  onConfirm: () => api.deleteReport(id), // commit shows loading; the dialog cannot be dismissed
});
if (ok) toast.success("Report deleted");`;
const asyncCodeReact = `const ok = await confirm({
  title: "Delete this report?",
  text: "It disappears for everyone it was shared with. This cannot be undone.",
  confirmLabel: "Delete report",
  cancelLabel: "Keep it",
  danger: true,
  onConfirm: () => api.deleteReport(id), // commit shows loading; the dialog cannot be dismissed
});
if (ok) toast.success("Report deleted");`;

const failCode = `const ok = await confirm({
  title: "Revoke Grace Kim’s access?",
  text: "She is signed out everywhere and loses access to 4 workspaces at once.",
  confirmLabel: "Revoke access",
  danger: true,
  onConfirm: async () => {
    try {
      await api.revoke(userId);
    } catch (e) {
      toast.danger("Access was not revoked", { description: "The directory did not answer. Nothing changed — try again." });
      throw e; // keeps the dialog open: the user can retry or cancel
    }
  },
});`;
const failCodeReact = `const ok = await confirm({
  title: "Revoke Grace Kim’s access?",
  text: "She is signed out everywhere and loses access to 4 workspaces at once.",
  confirmLabel: "Revoke access",
  danger: true,
  onConfirm: async () => {
    try {
      await api.revoke(userId);
    } catch (e) {
      toast.danger("Access was not revoked", { description: "The directory did not answer. Nothing changed — try again." });
      throw e; // keeps the dialog open: the user can retry or cancel
    }
  },
});`;

const left = ref("");
async function leave() {
	left.value = "";
	setTimeout(confirm.close, 2500);
	const ok = await confirm({
		title: "Move 125 students to Grade 6?",
		text: "In two seconds this page turns to another school and takes the question back.",
		confirmLabel: "Move students",
	});
	left.value = ok ? "Confirmed in time." : "Answered no: cancelled or taken back.";
}
const closeCode = `const confirm = useConfirm();

// The page goes away:
onBeforeUnmount(confirm.close);
// or it stays and shows something else:
watch(schoolId, () => confirm.close());

const ok = await confirm({
  title: "Move 125 students to Grade 6?",
  confirmLabel: "Move students",
}); // false once it is taken back`;
const closeCodeReact = `// Not in react-ecosphere yet.`;

const rows = [
	{ name: "useConfirm()", type: "(options) => Promise<boolean>", description: "Returns confirm(), a function of its own for each call of useConfirm(). It resolves true once confirmed (after onConfirm succeeds), false on Cancel, ×, Escape or the scrim. Questions queue and show one at a time.", react: { description: "Returns confirm(), the same function every time; call it from components, handlers or plain modules. It resolves true once confirmed (after onConfirm succeeds), false on Cancel, ×, Escape or the scrim. Questions queue and show one at a time." } },
	{ name: "options.title", type: "string", description: "The question, as the dialog title: “Delete this report?”." },
	{ name: "options.text", type: "string", description: "The subtitle: what happens, and for a destructive action what is lost." },
	{ name: "options.confirmLabel", type: "string", description: "Required. The commit button: name the consequence (“Delete report”), never “OK”." },
	{ name: "options.cancelLabel", type: "string", default: '"Cancel"', description: "The button that backs out. “Keep it” reads well beside a deletion." },
	{ name: "options.danger", type: "boolean", default: "false", description: "The commit becomes btn--danger." },
	{ name: "options.onConfirm", type: "() => unknown", description: "Runs on commit with the button loading; Cancel, ×, Escape and the scrim do nothing meanwhile. Settles → closes and resolves true. Throws → stays open; report the error yourself." },
	{ name: "confirm.close()", type: "() => void", description: "Withdraws the questions asked through this confirm, shown or waiting, and only those: they leave the screen and resolve false, and the focus returns as after Cancel. Where onConfirm is already running only the dialog goes, and the promise resolves once the work has ended: true, or false if it threw. Without it a question stays when the component that asked unmounts, and its answer still arrives.", react: false as const },
	{ name: "<EcoConfirmHost>", type: "component", description: "Renders the queue as an EcoDialog. Mount once near the app root. Without it, confirm() logs one console error and resolves false; on the server it resolves false." },
];
</script>

<template>
	<DocPage
		group="Feedback & overlays"
		title="Confirm"
		summary="Ask a yes-or-no question from anywhere and await the answer: a dialog with no body that names the consequence, and runs the work with the commit button loading."
		:components="['useConfirm', 'EcoConfirmHost']"
	>
		<DemoBlock
			title="Ask, then act"
			description="The promise resolves true for the commit and false for every way out. Replaces Modal.confirm and a-popconfirm."
			:code="askCode"
			:react="askCodeReact"
		>
			<EcoButton icon="archive-line" @click="archive">Archive 12 requests</EcoButton>
			<p v-if="archived !== null" class="caption" style="margin: 0; color: var(--text-secondary)">
				{{ archived ? "Confirmed: the requests would be archived." : "Cancelled: nothing changed." }}
			</p>
		</DemoBlock>

		<DemoBlock
			title="Destructive, with the work inside"
			description="Pass onConfirm and the commit shows its spinner while it runs; the dialog closes when it succeeds."
			:code="asyncCode"
			:react="asyncCodeReact"
		>
			<EcoButton variant="danger" icon="delete-bin-line" :disabled="deleted" @click="removeReport">Delete report</EcoButton>
			<EcoButton v-if="deleted" variant="tertiary" size="sm" @click="deleted = false">Restore demo</EcoButton>
		</DemoBlock>

		<DemoBlock
			title="When it fails"
			description="Throw from onConfirm to keep the dialog open. Say what went wrong yourself, with a toast; the user retries or cancels. This demo fails once, then succeeds."
			:code="failCode"
			:react="failCodeReact"
		>
			<EcoButton variant="danger" size="sm" icon="user-forbid-line" @click="revoke">Revoke access</EcoButton>
		</DemoBlock>

		<DemoBlock
			title="Taking a question back"
			description="A question belongs to the page that asked it. When that page goes away or turns to another record, confirm.close() withdraws its questions, shown or waiting, and nobody else’s. Vue only for now."
			:code="closeCode"
			:react="closeCodeReact"
		>
			<EcoButton icon="arrow-go-back-line" @click="leave">Ask, then change school</EcoButton>
			<p v-if="left" class="caption" style="margin: 0; color: var(--text-secondary)">{{ left }}</p>
		</DemoBlock>

		<EcoConfirmHost />
		<EcoToaster />
		<PropsTable :rows="rows" />
	</DocPage>
</template>
