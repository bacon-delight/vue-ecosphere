<script setup lang="ts">
import { reactive, ref } from "vue";
import { EcoCard, EcoListRow, EcoListRows } from "vue-ecosphere";
import type { StatusTone } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const rows = reactive([
	{ id: 1, initials: "DR", title: "Deploy request", subtitle: "Release 4.12 to production", preview: "Two checks are still running. Approval unlocks once they pass.", status: "warning" as StatusTone, statusLabel: "Pending", dot: true, meta: "2:20 PM", starred: true, read: false },
	{ id: 2, initials: "SC", title: "Schema change", subtitle: "Add index on orders.created_at", preview: "Reviewed and merged. Migration will run in the next window.", status: "success" as StatusTone, statusLabel: "Merged", dot: true, meta: "11:20 AM", starred: false, read: false },
	{ id: 3, initials: "AL", title: "Access log", subtitle: "Unrecognised sign-in from a new device", preview: "Location and device do not match this account’s recent history.", status: "danger" as StatusTone, statusLabel: "Needs review", dot: true, meta: "9 Aug", starred: false, read: true },
	{ id: 4, initials: "BK", title: "Backup", subtitle: "Weekly snapshot completed", preview: "Retained for 30 days. Nothing to do.", status: "neutral" as StatusTone, statusLabel: "Archived", dot: false, meta: "7 Aug", starred: true, read: true },
]);
const opened = ref("");
function open(r: (typeof rows)[number]) {
	r.read = true;
	opened.value = r.title;
}

const code = `<EcoListRows>
  <EcoListRow
    v-for="r in rows"
    :key="r.id"
    v-model:starred="r.starred"
    :initials="r.initials"
    :title="r.title"
    :subtitle="r.subtitle"
    :preview="r.preview"
    :status="r.status"
    :status-label="r.statusLabel"
    :status-dot="r.dot"
    :meta="r.meta"
    :read="r.read"
    @open="open(r)"
    @more="showMenu(r, $event)"
  />
</EcoListRows>`;
const codeReact = `<EcoListRows>
  {rows.map((r) => (
    <EcoListRow
      key={r.id}
      starred={r.starred}
      onStarredChange={(starred) => update(r.id, { starred })}
      initials={r.initials}
      title={r.title}
      subtitle={r.subtitle}
      preview={r.preview}
      status={r.status}
      statusLabel={r.statusLabel}
      statusDot={r.dot}
      meta={r.meta}
      read={r.read}
      onOpen={() => open(r)}
      onMore={(event) => showMenu(r, event)}
    />
  ))}
</EcoListRows>`;

const slotCode = `<EcoListRow title="Access log" subtitle="Unrecognised sign-in from a new device" initials="AL" read meta="9 Aug">
  <template #badge><span class="badge badge--danger"><span class="badge__dot" aria-hidden="true"></span>Needs review</span></template>
</EcoListRow>`;
const slotCodeReact = `<EcoListRow
  title="Access log"
  subtitle="Unrecognised sign-in from a new device"
  initials="AL"
  read
  meta="9 Aug"
  badge={<span className="badge badge--danger"><span className="badge__dot" aria-hidden="true"></span>Needs review</span>}
/>`;

const narrow = `<EcoCard title="Templates">
  <EcoListRows>
    <EcoListRow
      v-for="t in templates"
      :key="t.key"
      :title="t.name"
      :subtitle="t.description"
      read
      :starrable="false"
      :more-button="false"
      @open="select(t)"
    />
  </EcoListRows>
</EcoCard>`;
const narrowReact = `<EcoCard title="Templates">
  <EcoListRows>
    {templates.map((t) => (
      <EcoListRow
        key={t.key}
        title={t.name}
        subtitle={t.description}
        read
        starrable={false}
        moreButton={false}
        onOpen={() => select(t)}
      />
    ))}
  </EcoListRows>
</EcoCard>`;
const templates = [
	{ key: "invite", name: "Invite", description: "Sent when someone is invited to a workspace, with the link to set a password." },
	{ key: "reset", name: "Password reset", description: "Sent when a user asks to reset their password." },
	{ key: "digest", name: "Weekly digest", description: "A summary of the week’s activity, sent on Monday mornings." },
];

const props = [
	{ name: "title / subtitle / preview", type: "string", description: "The body in fixed order. Only the preview truncates. Slots of the same names override.", react: { type: "ReactNode", description: "The body in fixed order. Only the preview truncates. A node renders as given; the star and overflow buttons are named from title only when it is a string." } },
	{ name: "initials", type: "string", description: "Avatar initials. The #avatar slot overrides it.", react: { description: "Avatar initials. The avatar prop (ReactNode) overrides it." } },
	{ name: "read", type: "boolean", default: "false", description: "Settled row (is-read). Unread rows show the dot and an sr “Unread”." },
	{ name: "v-model:starred", type: "boolean", default: "false", description: "The leading star toggle (aria-pressed)." },
	{ name: "starrable", type: "boolean", default: "true", description: "Show the star toggle." },
	{ name: "status / statusLabel", type: "StatusTone / string", description: "Status badge; or use the #badge slot.", react: { description: "Status badge; or pass your own as the badge prop (ReactNode)." } },
	{ name: "statusDot", type: "boolean", default: "true", description: "Show the badge dot." },
	{ name: "meta", type: "string", description: "Time or date at the end.", react: { type: "ReactNode" } },
	{ name: "selected", type: "boolean", default: "false", description: "Selected row (is-sel)." },
	{ name: "moreButton / moreExpanded", type: "boolean", default: "true / false", description: "Overflow button and its aria-expanded while its menu is open." },
	{ name: "@open", type: "(event) => void", description: "The row opened: a click anywhere on it, or Enter / Space on its title. The title is a button that covers the row, so the row is one tab stop and its own buttons stay separate." },
	{ name: "@more", type: "(event: MouseEvent) => void", description: "Overflow button clicked. Open a Menu from it." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="List row"
		summary="The workhorse row: star, avatar, title, subtitle and preview, a status badge, meta and an overflow button."
		:components="['EcoListRow', 'EcoListRows']"
	>
		<DemoBlock
			title="Rows"
			description="Unread by default; opening a row settles it to read. The row is a button: click it or press Enter. Star and overflow act on their own."
			:code="code" :react="codeReact"
			column
		>
			<EcoListRows>
				<EcoListRow
					v-for="r in rows"
					:key="r.id"
					v-model:starred="r.starred"
					:initials="r.initials"
					:title="r.title"
					:subtitle="r.subtitle"
					:preview="r.preview"
					:status="r.status"
					:status-label="r.statusLabel"
					:status-dot="r.dot"
					:meta="r.meta"
					:read="r.read"
					@open="open(r)"
				/>
			</EcoListRows>
			<p class="caption" aria-live="polite">{{ opened ? `Opened ${opened}` : "Open a row to mark it read." }}</p>
		</DemoBlock>

		<DemoBlock title="Badge slot" description="Pass any badge markup through the #badge slot." :code="slotCode" :react="slotCodeReact" column>
			<EcoListRows>
				<EcoListRow title="Access log" subtitle="Unrecognised sign-in from a new device" initials="AL" read meta="9 Aug">
					<template #badge><span class="badge badge--danger"><span class="badge__dot" aria-hidden="true"></span>Needs review</span></template>
				</EcoListRow>
			</EcoListRows>
		</DemoBlock>

		<DemoBlock
			title="In a narrow card"
			description="A list of rows answers to its own width as well as the window’s. Under 720px the preview drops out; under 520px the rows stack, the title over a subtitle that wraps. Put the line that must stay readable in subtitle."
			:code="narrow"
			:react="narrowReact"
			canvas
		>
			<div style="max-width: 320px; width: 100%">
				<EcoCard title="Templates">
					<EcoListRows>
						<EcoListRow
							v-for="t in templates"
							:key="t.key"
							:title="t.name"
							:subtitle="t.description"
							read
							:starrable="false"
							:more-button="false"
						/>
					</EcoListRows>
				</EcoCard>
			</div>
		</DemoBlock>

		<PropsTable :rows="props" />
	</DocPage>
</template>
