<script setup lang="ts">
import { ref } from "vue";
import { EcoMenu, type EcoMenuItem } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const acctOpen = ref(false);
const last = ref("");
const account: EcoMenuItem[] = [
	{ label: "Profile", icon: "user-3-line" },
	{ label: "Settings", icon: "settings-3-line" },
	{ label: "Members", icon: "team-line" },
	{ label: "Keyboard shortcuts", icon: "keyboard-line" },
	{ type: "separator" },
	{ label: "Sign out", icon: "logout-box-r-line" },
];

const filterOpen = ref(false);
const filterChecked = ref<(string | number)[]>(["awaiting"]);
const filterItems: EcoMenuItem[] = [
	{ type: "checkbox", label: "Starred", value: "starred" },
	{ type: "checkbox", label: "Awaiting review", value: "awaiting" },
	{ type: "checkbox", label: "Replied", value: "replied" },
	{ type: "checkbox", label: "Scheduled", value: "call" },
	{ type: "checkbox", label: "Call Held", value: "callheld" },
	{ type: "checkbox", label: "Inactive", value: "none" },
];

const rangeOpen = ref(false);
const range = ref<string | number | undefined>("week");
const rangeItems: EcoMenuItem[] = [
	{ type: "radio", label: "Week", value: "week" },
	{ type: "radio", label: "Month", value: "month" },
	{ type: "radio", label: "All time", value: "all" },
];
const rangeLabel = (v: unknown) => rangeItems.find((i) => i.value === v)?.label ?? "Range";

const recentOpen = ref(false);
const recent = ref<string | number | undefined>("midterm");
const recentItems: EcoMenuItem[] = [
	{ type: "radio", label: "Midterm average", value: "midterm", hint: "Today, 9:41 AM" },
	{ type: "radio", label: "Attendance this term", value: "attendance", hint: "Yesterday, 4:12 PM" },
	{ type: "radio", label: "Fee reminders", value: "fees", hint: "Monday, 11:03 AM" },
];

const colsOpen = ref(false);
const cols = ref<(string | number)[]>(["Request", "Owner", "Status", "Age", "Updated"]);
const colItems: EcoMenuItem[] = [
	"Request",
	"Owner",
	"Status",
	"Age",
	"Seats",
	"Destination",
	"Region",
	"Updated",
	"Created by",
	"Reference",
	"Cost centre",
	"Approver",
].map((label) => ({ type: "checkbox", label }));
const compact = ref<(string | number)[]>([]);

const accountCode = `<EcoMenu v-model:open="open" :items="[
  { label: 'Profile', icon: 'user-3-line' },
  { label: 'Settings', icon: 'settings-3-line' },
  { label: 'Members', icon: 'team-line' },
  { label: 'Keyboard shortcuts', icon: 'keyboard-line' },
  { type: 'separator' },
  { label: 'Sign out', icon: 'logout-box-r-line' },
]" align="right" @select="(item) => …">
  <template #trigger="{ attrs }">
    <button class="avatar avatar--sm" type="button" aria-label="Account, Alex Jordan" v-bind="attrs">AJ</button>
  </template>
  <template #head>
    <div class="menu__who">…Alex Jordan · alex.jordan@example.com…</div>
  </template>
  <template #foot>
    <span class="menu__who-h">Northwind workspace</span>
    <button class="link link--ul" type="button" role="menuitem">Switch</button>
  </template>
</EcoMenu>`;
const accountCodeReact = `const [open, setOpen] = useState(false);

<EcoMenu open={open} onOpenChange={setOpen} items={[
  { label: "Profile", icon: "user-3-line" },
  { label: "Settings", icon: "settings-3-line" },
  { label: "Members", icon: "team-line" },
  { label: "Keyboard shortcuts", icon: "keyboard-line" },
  { type: "separator" },
  { label: "Sign out", icon: "logout-box-r-line" },
]} align="right" onSelect={(item) => …}
  renderTrigger={({ attrs }) => (
    <button className="avatar avatar--sm" type="button" aria-label="Account, Alex Jordan" {...attrs}>AJ</button>
  )}
  head={<div className="menu__who">…Alex Jordan · alex.jordan@example.com…</div>}
  renderFoot={() => (
    <>
      <span className="menu__who-h">Northwind workspace</span>
      <button className="link link--ul" type="button" role="menuitem">Switch</button>
    </>
  )}
/>`;

const filterCode = `<EcoMenu v-model:open="open" v-model:checked="checked" wide label="Filter requests" :items="[
  { type: 'checkbox', label: 'Starred', value: 'starred' },
  { type: 'checkbox', label: 'Awaiting review', value: 'awaiting' },
  …
]">
  <template #trigger="{ attrs }"><EcoButton icon="filter-3-line" v-bind="attrs">Filter</EcoButton></template>
</EcoMenu>`;
const filterCodeReact = `<EcoMenu open={open} onOpenChange={setOpen} checked={checked} onCheckedChange={setChecked} wide label="Filter requests" items={[
  { type: "checkbox", label: "Starred", value: "starred" },
  { type: "checkbox", label: "Awaiting review", value: "awaiting" },
  …
]}
  renderTrigger={({ attrs }) => <EcoButton icon="filter-3-line" {...attrs}>Filter</EcoButton>}
/>`;

const rangeCode = `<EcoMenu v-model:open="open" v-model:selected="range" :items="[
  { type: 'radio', label: 'Week', value: 'week' },
  { type: 'radio', label: 'Month', value: 'month' },
  { type: 'radio', label: 'All time', value: 'all' },
]">
  <template #trigger="{ attrs }"><EcoButton size="sm" icon-end="arrow-down-s-line" v-bind="attrs">Week</EcoButton></template>
</EcoMenu>`;
const rangeCodeReact = `<EcoMenu open={open} onOpenChange={setOpen} selected={range} onSelectedChange={setRange} items={[
  { type: "radio", label: "Week", value: "week" },
  { type: "radio", label: "Month", value: "month" },
  { type: "radio", label: "All time", value: "all" },
]}
  renderTrigger={({ attrs }) => <EcoButton size="sm" iconEnd="arrow-down-s-line" {...attrs}>Week</EcoButton>}
/>`;

const recentCode = `<EcoMenu v-model:open="open" v-model:selected="conversation" wide :items="[
  { type: 'radio', label: 'Midterm average', value: 'midterm', hint: 'Today, 9:41 AM' },
  { type: 'radio', label: 'Attendance this term', value: 'attendance', hint: 'Yesterday, 4:12 PM' },
  { type: 'radio', label: 'Fee reminders', value: 'fees', hint: 'Monday, 11:03 AM' },
]">
  <template #trigger="{ attrs }"><EcoButton size="sm" icon-end="arrow-down-s-line" v-bind="attrs">Conversations</EcoButton></template>
</EcoMenu>`;

const scrollCode = `<EcoMenu v-model:open="open" v-model:checked="columns" scroll head="Columns" :items="columnItems">
  <template #trigger="{ attrs }">…</template>
  <template #foot>
    <!-- a setting that stays in reach while the list scrolls -->
  </template>
</EcoMenu>`;
const scrollCodeReact = `<EcoMenu open={open} onOpenChange={setOpen} checked={columns} onCheckedChange={setColumns} scroll head="Columns" items={columnItems}
  renderTrigger={({ attrs }) => …}
  renderFoot={() => (
    <>{/* a setting that stays in reach while the list scrolls */}</>
  )}
/>`;

const rows = [
	{ name: "items", type: "EcoMenuItem[]", description: "{ type?: 'item' | 'checkbox' | 'radio' | 'separator' | 'head', label, value?, icon?, hint?, danger?, disabled? }. hint is a muted second line under an item, checkbox or radio entry. Or write menu__opt buttons in the default slot.", react: { description: "{ type?: 'item' | 'checkbox' | 'radio' | 'separator' | 'head', label, value?, icon?, danger?, disabled? }. Or write menu__opt buttons as children (a node, or a function of { close })." } },
	{ name: "v-model:open", type: "boolean", default: "false", description: "Open state (menu.is-open). Escape and an outside click close it; Escape returns focus to the trigger.", react: { description: "Open state (menu.is-open). Escape and an outside click close it; Escape returns focus to the trigger. Or defaultOpen; a ref exposes show(), close() and toggle()." } },
	{ name: "v-model:checked", type: "(string | number)[]", default: "[]", description: "Values of the ticked checkbox entries. Checklist entries toggle without closing." },
	{ name: "v-model:selected", type: "string | number", description: "Value of the chosen radio entry (tick); choosing closes the menu." },
	{ name: "align", type: '"left" | "right"', default: '"left"', description: "right → menu--right, aligned to the trigger's right edge. A single-choice menu (radio items) is a rangemenu and always opens from the right edge." },
	{ name: "wide", type: "boolean", default: "false", description: "menu--wide (320px)." },
	{ name: "scroll", type: "boolean", default: "false", description: "menu--scroll: entries scroll in menu__scroll under a fixed menu__foot." },
	{ name: "head", type: "string", description: "Uppercase caption (menu__head). The #head slot replaces it (e.g. menu__who).", react: { type: "ReactNode", description: "Uppercase caption (menu__head). A node instead of text replaces it (e.g. menu__who)." } },
	{ name: "#trigger", type: "slot { attrs, open, toggle }", description: "Bind attrs to your button: aria-haspopup, aria-expanded, aria-controls, click and ArrowDown/ArrowUp to open.", react: { type: "(scope: { attrs, open, toggle }) => ReactNode", description: "Spread attrs on your button: id, aria-haspopup, aria-expanded, aria-controls, onClick and ArrowDown/ArrowUp to open." } },
	{ name: "#foot", type: "slot { close }", description: "menu__foot (split layout unless scroll). The arrow keys reach its controls after the entries. Give a button there `role=\"menuitem\"`.", react: { type: "(scope: { close }) => ReactNode", description: "menu__foot (split layout unless scroll)." } },
	{ name: "@select", type: "(item) => void", description: "An entry was chosen." },
];
</script>

<template>
	<DocPage
		group="Feedback & overlays"
		title="Menu"
		summary="A popup list anchored to the control that opened it: actions, a checklist, a single choice with a tick, or a long checklist under a fixed footer."
		:components="['EcoMenu']"
	>
		<DemoBlock
			title="Account menu"
			description="Actions close the menu. Arrow keys, Home and End move between entries; Escape closes and returns focus."
			:code="accountCode"
			:react="accountCodeReact"
		>
			<div style="min-height: 360px; width: 100%; display: flex; justify-content: flex-end; align-items: flex-start; gap: 16px">
				<p v-if="last" class="caption" style="margin: 8px 0 0; color: var(--text-secondary)">Chose “{{ last }}”</p>
				<EcoMenu v-model:open="acctOpen" :items="account" align="right" @select="(i) => (last = i.label ?? '')">
					<template #trigger="{ attrs }">
						<button class="avatar avatar--sm" type="button" aria-label="Account, Alex Jordan" v-bind="attrs">AJ</button>
					</template>
					<template #head>
						<div class="menu__who">
							<span class="avatar avatar--sm" aria-hidden="true">AJ</span>
							<span class="menu__who-b">
								<span class="menu__who-top"
									><span class="menu__who-n">Alex Jordan</span
									><span class="badge badge--accent"><span class="badge__dot" aria-hidden="true"></span>Admin</span></span
								>
								<span class="menu__who-h">alex.jordan@example.com</span>
							</span>
						</div>
					</template>
					<template #foot>
						<span class="menu__who-h">Northwind workspace</span>
						<button class="link link--ul" type="button" role="menuitem">Switch</button>
					</template>
				</EcoMenu>
			</div>
		</DemoBlock>

		<DemoBlock title="Filter menu" description="A checklist toggles without closing, so several entries change in one visit." :code="filterCode" :react="filterCodeReact">
			<div style="min-height: 300px; width: 100%">
				<EcoMenu v-model:open="filterOpen" v-model:checked="filterChecked" :items="filterItems" wide label="Filter requests">
					<template #trigger="{ attrs }">
						<button class="btn btn--secondary" type="button" v-bind="attrs">
							<i class="ri-filter-3-line" aria-hidden="true"></i>Filter<span v-if="filterChecked.length" class="tab__n">{{ filterChecked.length }}</span>
						</button>
					</template>
				</EcoMenu>
			</div>
		</DemoBlock>

		<DemoBlock title="Range menu" description="A single choice marks the current value with a tick and closes on choosing." :code="rangeCode" :react="rangeCodeReact">
			<div style="min-height: 190px; width: 100%; display: flex; justify-content: flex-end; align-items: flex-start">
				<EcoMenu v-model:open="rangeOpen" v-model:selected="range" :items="rangeItems">
					<template #trigger="{ attrs }">
						<button class="btn btn--secondary btn--sm" type="button" v-bind="attrs">
							{{ rangeLabel(range) }}<i class="ri-arrow-down-s-line" aria-hidden="true"></i>
						</button>
					</template>
				</EcoMenu>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Entries with a second line"
			description="A hint under each label, here when a conversation was last used."
			:code="recentCode"
			:react="'// Not in react-ecosphere yet.'"
		>
			<div style="min-height: 250px; width: 100%">
				<EcoMenu v-model:open="recentOpen" v-model:selected="recent" :items="recentItems" wide>
					<template #trigger="{ attrs }">
						<button class="btn btn--secondary btn--sm" type="button" v-bind="attrs">
							Conversations<i class="ri-arrow-down-s-line" aria-hidden="true"></i>
						</button>
					</template>
				</EcoMenu>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Long checklist, fixed footer"
			description="A table's column chooser: the entries scroll, and Compact rows stays in reach underneath."
			:code="scrollCode"
			:react="scrollCodeReact"
		>
			<div style="min-height: 420px; width: 100%">
				<EcoMenu v-model:open="colsOpen" v-model:checked="cols" :items="colItems" scroll head="Columns" label="Columns and density">
					<template #trigger="{ attrs }">
						<button class="btn btn--secondary btn--sm" type="button" v-bind="attrs">
							<i class="ri-layout-column-line" aria-hidden="true"></i>Columns
						</button>
					</template>
					<template #foot>
						<button
							class="menu__opt"
							:class="{ on: compact.length > 0 }"
							role="menuitemcheckbox"
							:aria-checked="compact.length > 0 ? 'true' : 'false'"
							type="button"
							@click="compact = compact.length ? [] : ['compact']"
						>
							<span class="check" aria-hidden="true"><i class="ri-check-line"></i></span><span class="lbl">Compact rows</span>
						</button>
					</template>
				</EcoMenu>
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
