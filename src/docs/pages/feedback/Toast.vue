<script setup lang="ts">
import { EcoButton, EcoToast, EcoToaster, useToast } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const toast = useToast();

function added() {
	toast.success("Destination added", { description: "Primary cluster is receiving traffic. The first batch lands within a minute." });
}
function expiring() {
	toast.warning("Certificate expires in 6 days", {
		description: "Auto-renewal is off for api.internal, so this one needs a manual rotation.",
		action: "Renew now",
		duration: 0,
	});
}
function failed() {
	toast.danger("Rotation failed", {
		description: "The old connection pool still holds four sessions. Nothing changed — retry once they drain.",
		action: "View log",
		duration: 0,
	});
}
function queued() {
	toast.info("Export queued", { description: "You will get a notification when the file is ready to download." });
}
function rebuilding() {
	toast.accent("Rebuilding search index", { description: "About nine minutes. Results stay available from the old index until it finishes." });
}
function saved() {
	toast.success("Record saved", { duration: 3000 });
}

const liveCode = `<!-- once, near the app root -->
<EcoToaster />

<script setup lang="ts">
import { useToast } from "vue-ecosphere";
const toast = useToast();

toast.success("Destination added", {
  description: "Primary cluster is receiving traffic. The first batch lands within a minute.",
});
toast.danger("Rotation failed", {
  description: "The old connection pool still holds four sessions. Nothing changed — retry once they drain.",
  action: "View log", onAction: openLog, duration: 0,   // 0 = stays until dismissed
});
toast.accent("Rebuilding search index", { description: "About nine minutes…" });
<` + `/script>`;
const liveCodeReact = `// once, near the app root
<EcoToaster />

// anywhere: a component, an event handler, a plain module
import { useToast } from "react-ecosphere";
const toast = useToast();

toast.success("Destination added", {
  description: "Primary cluster is receiving traffic. The first batch lands within a minute.",
});
toast.danger("Rotation failed", {
  description: "The old connection pool still holds four sessions. Nothing changed — retry once they drain.",
  action: "View log", onAction: openLog, duration: 0,   // 0 = stays until dismissed
});
toast.accent("Rebuilding search index", { description: "About nine minutes…" });`;

const staticCode = `<EcoToast tone="success" title="Destination added"
  description="Primary cluster is receiving traffic. The first batch lands within a minute." />
<EcoToast tone="warning" title="Certificate expires in 6 days"
  description="Auto-renewal is off for api.internal, so this one needs a manual rotation." action="Renew now" />
<EcoToast tone="danger" title="Rotation failed" description="…" action="View log" />
<EcoToast tone="info" title="Export queued" description="…" />`;
const staticCodeReact = `<EcoToast tone="success" title="Destination added"
  description="Primary cluster is receiving traffic. The first batch lands within a minute." />
<EcoToast tone="warning" title="Certificate expires in 6 days"
  description="Auto-renewal is off for api.internal, so this one needs a manual rotation." action="Renew now" />
<EcoToast tone="danger" title="Rotation failed" description="…" action="View log" />
<EcoToast tone="info" title="Export queued" description="…" />`;

const rows = [
	{ name: "useToast()", type: "{ push, success, warning, danger, info, accent, dismiss, clear, toasts }", description: "push(options) returns an id; the tone shortcuts take (title, options?).", react: { description: "push(options) returns an id; the tone shortcuts take (title, options?). Callable anywhere, not only in components; toasts is the queue at the moment you read it (EcoToaster is what re-renders)." } },
	{ name: "options.title", type: "string", description: "A fact, not a sentence: “Rotation failed”." },
	{ name: "options.description", type: "string", description: "What did not happen and what to do. Drop it for “Record saved”." },
	{ name: "options.tone", type: '"success" | "warning" | "danger" | "info" | "accent"', default: '"accent"', description: "Maps to toast--*; accent has no modifier (progress). Each tone has a fixed icon." },
	{ name: "options.action / onAction", type: "string / () => void", description: "One action link at most; clicking it runs onAction and dismisses." },
	{ name: "options.duration", type: "number", default: "6000", description: "Auto-dismiss in ms. 0 keeps it until dismissed." },
	{ name: "<EcoToaster>", type: "component", description: "The fixed bottom-left toasts stack, newest at the bottom. Mount once. The stack is the polite live region that reads each toast out.", react: { description: "The fixed bottom-left toasts stack, newest at the bottom. Mount once; to is a CSS selector for the portal target (default body)." } },
	{ name: "<EcoToast>", type: "component", description: "One toast: title, description, tone, icon?, action, dismissible, leaving, live (role=\"status\", default true; the toaster sets false); emits dismiss and action.", react: { description: "One toast: title, description (or children), tone, icon?, action (text, or a node that replaces the link), dismissible, leaving; onDismiss and onAction." } },
];
</script>

<template>
	<DocPage
		group="Feedback & overlays"
		title="Toast"
		summary="Bottom-left toasts: a title you can read in half a second, plus an optional line that says what it means, in four status types."
		:components="['EcoToaster', 'EcoToast', 'useToast']"
	>
		<DemoBlock
			title="Push a toast"
			description="Each button pushes a toast to the bottom-left stack. Confirmations dismiss themselves; failures stay until dismissed."
			:code="liveCode"
			:react="liveCodeReact"
		>
			<EcoButton variant="primary" size="sm" @click="added">Add destination</EcoButton>
			<EcoButton size="sm" @click="expiring">Check certificates</EcoButton>
			<EcoButton size="sm" @click="failed">Rotate credentials</EcoButton>
			<EcoButton size="sm" @click="queued">Export</EcoButton>
			<EcoButton size="sm" @click="rebuilding">Rebuild index</EcoButton>
			<EcoButton size="sm" @click="saved">Save record</EcoButton>
			<EcoButton variant="tertiary" size="sm" @click="toast.clear()">Dismiss all</EcoButton>
		</DemoBlock>

		<DemoBlock title="Types" description="The left rule and icon carry the status; the surface stays white." :code="staticCode" :react="staticCodeReact" column>
			<div class="stack" style="display: grid; gap: 12px">
				<EcoToast tone="success" title="Destination added" description="Primary cluster is receiving traffic. The first batch lands within a minute." />
				<EcoToast tone="warning" title="Certificate expires in 6 days" description="Auto-renewal is off for api.internal, so this one needs a manual rotation." action="Renew now" />
				<EcoToast tone="danger" title="Rotation failed" description="The old connection pool still holds four sessions. Nothing changed — retry once they drain." action="View log" />
				<EcoToast tone="info" title="Export queued" description="You will get a notification when the file is ready to download." />
			</div>
		</DemoBlock>

		<DemoBlock title="Neutral, and title only" column>
			<div class="stack" style="display: grid; gap: 12px">
				<EcoToast title="Rebuilding search index" description="About nine minutes. Results stay available from the old index until it finishes." />
				<EcoToast tone="success" title="Record saved" />
			</div>
		</DemoBlock>

		<EcoToaster />
		<PropsTable :rows="rows" />
	</DocPage>
</template>
