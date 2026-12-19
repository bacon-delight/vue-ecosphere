<script setup lang="ts">
import { ref } from "vue";
import { EcoTaskRow, EcoTaskRows } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const last = ref("");

const code = `<EcoTaskRows>
  <EcoTaskRow
    media="01"
    title="Certificate renewal"
    subtitle="api.internal expires in 6 days"
    description="Auto-renewal is off for this domain, so it needs a manual rotation before the expiry date."
    due="Jul 24"
    action-label="Renew now"
    @action="renew"
    @snooze="snooze"
    @dismiss="dismiss"
  />
  <EcoTaskRow
    media="02"
    title="Unassigned reports"
    subtitle="14 items with no owner"
    description="Items sitting unassigned for more than a week stop appearing in weekly summaries."
    due="Jul 22"
    action-label="Assign"
  />
</EcoTaskRows>`;
const codeReact = `<EcoTaskRows>
  <EcoTaskRow
    media="01"
    title="Certificate renewal"
    subtitle="api.internal expires in 6 days"
    description="Auto-renewal is off for this domain, so it needs a manual rotation before the expiry date."
    due="Jul 24"
    actionLabel="Renew now"
    onAction={renew}
    onSnooze={snooze}
    onDismiss={dismiss}
  />
  <EcoTaskRow
    media="02"
    title="Unassigned reports"
    subtitle="14 items with no owner"
    description="Items sitting unassigned for more than a week stop appearing in weekly summaries."
    due="Jul 22"
    actionLabel="Assign"
  />
</EcoTaskRows>`;

const narrow = `<!-- A side column about 360px wide -->
<EcoTaskRows>
  <EcoTaskRow
    media="03"
    title="Rotate the signing key for billing-exports.eu-central.internal"
    due="Jul 26"
    action-label="Rotate"
  />
</EcoTaskRows>`;
const narrowReact = `{/* A side column about 360px wide */}
<EcoTaskRows>
  <EcoTaskRow
    media="03"
    title="Rotate the signing key for billing-exports.eu-central.internal"
    due="Jul 26"
    actionLabel="Rotate"
  />
</EcoTaskRows>`;

const props = [
	{ name: "title / subtitle", type: "string", description: "The top line." },
	{ name: "description", type: "string", description: "Body sentence; the default slot overrides it.", react: { description: "Body sentence; children override it." } },
	{ name: "media", type: "string", description: "Avatar text (“01”, initials). The #media slot overrides it.", react: { type: "ReactNode", description: "Avatar text (“01”, initials). Any other node replaces the avatar." } },
	{ name: "due / dueLabel", type: "string", default: '— / "Due"', description: "Renders “Due <b>Jul 24</b>”. The #meta slot overrides it.", react: { description: "Renders “Due <b>Jul 24</b>”. The meta prop (ReactNode) overrides it." } },
	{ name: "actionLabel", type: "string", description: "The one primary. Name the action, never “OK”." },
	{ name: "snooze / dismiss", type: "boolean", default: "true", description: "Show the outlined icon buttons." },
	{ name: "snoozeLabel / dismissLabel", type: "string", default: '"Snooze" / "Dismiss"', description: "Their titles; the aria-label adds the row title." },
	{ name: "@action / @snooze / @dismiss", type: "() => void", description: "Button clicks. The #actions slot replaces all three.", react: { description: "Button clicks. The actions prop (ReactNode) replaces all three." } },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Task row"
		summary="A row that owes you an action: media, a two-line body with a due date, one primary and two outlined icon buttons."
		:components="['EcoTaskRow', 'EcoTaskRows']"
	>
		<DemoBlock title="Rows" description="Wrap the rows in EcoTaskRows: it owns the surface and the dividers. Three ranked choices per row." :code="code" :react="codeReact" column>
			<EcoTaskRows>
				<EcoTaskRow
					media="01"
					title="Certificate renewal"
					subtitle="api.internal expires in 6 days"
					description="Auto-renewal is off for this domain, so it needs a manual rotation before the expiry date."
					due="Jul 24"
					action-label="Renew now"
					@action="last = 'Renew now: Certificate renewal'"
					@snooze="last = 'Snoozed Certificate renewal'"
					@dismiss="last = 'Dismissed Certificate renewal'"
				/>
				<EcoTaskRow
					media="02"
					title="Unassigned reports"
					subtitle="14 items with no owner"
					description="Items sitting unassigned for more than a week stop appearing in weekly summaries."
					due="Jul 22"
					action-label="Assign"
					@action="last = 'Assign: Unassigned reports'"
					@snooze="last = 'Snoozed Unassigned reports'"
					@dismiss="last = 'Dismissed Unassigned reports'"
				/>
			</EcoTaskRows>
			<p class="caption" aria-live="polite">{{ last || "Use a row’s actions." }}</p>
		</DemoBlock>

		<DemoBlock title="A long title in a narrow column" description="The title wraps, breaking a long name where it must, so the actions keep their place beside it." :code="narrow" :react="narrowReact" column>
			<div style="width: 360px; max-width: 100%">
				<EcoTaskRows>
					<EcoTaskRow
						media="03"
						title="Rotate the signing key for billing-exports.eu-central.internal"
						due="Jul 26"
						action-label="Rotate"
					/>
				</EcoTaskRows>
			</div>
		</DemoBlock>

		<PropsTable :rows="props" />
	</DocPage>
</template>
