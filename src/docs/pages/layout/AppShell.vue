<script setup lang="ts">
import { ref } from "vue";
import { EcoAccountMenu, EcoAppShell, EcoNavItem, EcoNavSection, EcoButton, EcoPageHeader, EcoSegmented, EcoSwitch } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

/** The demo shell stays expanded: the rail is body-scoped and would collapse this site's sidebar too. */
const railTried = ref(false);
const style = ref<"static" | "inset" | "island" | "none">("inset");
const autoHide = ref(false);
const styleOptions = [
	{ label: "Inset", value: "inset" as const },
	{ label: "Island", value: "island" as const },
	{ label: "Static", value: "static" as const },
	{ label: "None", value: "none" as const },
];
const demoRows = Array.from({ length: 14 }, (_, i) => `Request ${1040 + i}`);
const floatCode = `<!-- inset (default, recommended) | island | static | none -->
<!-- auto-hide only where a page needs the room: here, routes with meta.autoHide -->
<EcoAppShell topbar-style="inset" :topbar-auto-hide="!!route.meta.autoHide" where="Requests">
  <template #nav>…</template>
  <template #topbar-end>
    <button class="iconbtn" type="button" aria-label="Notifications"><i class="ri-notification-3-line"></i></button>
  </template>
  <!-- the signed-in user: end of the topbar, or the sidebar foot with topbar-style="none" -->
  <template #user>
    <button class="avatar avatar--sm" type="button" aria-label="Account, Alex Jordan">AJ</button>
  </template>
  <RouterView />
</EcoAppShell>`;
const floatReact = `{/* "inset" (default, recommended) | "island" | "static" | "none" */}
{/* auto-hide only where a page needs the room: here, routes whose handle asks for it */}
<EcoAppShell
  topbarStyle="inset"
  topbarAutoHide={matches.some((m) => m.handle?.autoHide)}
  where="Requests"
  nav={…}
  topbarEnd={<button className="iconbtn" type="button" aria-label="Notifications"><i className="ri-notification-3-line"></i></button>}
  user={<button className="avatar avatar--sm" type="button" aria-label="Account, Alex Jordan">AJ</button>}
>
  <Outlet />
</EcoAppShell>`;
const placeCode = `<!-- the topbar stays; the account sits beside the rail button -->
<EcoAppShell user-placement="sidebar" where="Requests">
  <template #nav>…</template>
  <template #user><EcoAccountMenu name="Alex Jordan" detail="Owner" :items="items" /></template>
  <RouterView />
</EcoAppShell>`;
const placeReact = `{/* the topbar stays; the account sits beside the rail button */}
<EcoAppShell
  userPlacement="sidebar"
  where="Requests"
  nav={…}
  user={<EcoAccountMenu name="Alex Jordan" detail="Owner" items={items} />}
>
  <Outlet />
</EcoAppShell>`;
const open = ref(false);
const current = ref("Requests");

const nav = [
	{ section: "Overview", items: [
		{ label: "Dashboard", icon: "layout-grid-line" },
		{ label: "Search", icon: "search-line" },
		{ label: "Saved items", icon: "contacts-book-line" },
	] },
	{ section: "Work", items: [
		{ label: "Activity", icon: "table-line" },
		{ label: "Requests", icon: "mail-line", count: 4 },
	] },
];

function go(e: MouseEvent, label: string) {
	e.preventDefault();
	current.value = label;
}

const shell = `<EcoAppShell v-model:rail="rail" brand="Ecosphere" brand-suffix="Campus" where="Requests">
  <template #nav>
    <EcoNavSection>Overview</EcoNavSection>
    <EcoNavItem icon="layout-grid-line" label="Dashboard" to="/dashboard" />
    <EcoNavItem icon="search-line" label="Search" to="/search" />
    <EcoNavItem icon="contacts-book-line" label="Saved items" to="/saved" />
    <EcoNavSection>Work</EcoNavSection>
    <EcoNavItem icon="table-line" label="Activity" to="/activity" />
    <EcoNavItem icon="mail-line" label="Requests" to="/requests" :count="4" />
  </template>

  <template #topbar-end>
    <button class="iconbtn" type="button" data-tip="Notifications" aria-label="Notifications">
      <i class="ri-notification-3-line" aria-hidden="true"></i>
      <span class="iconbtn__dot" aria-hidden="true"></span>
    </button>
    <button class="avatar avatar--sm" type="button" aria-label="Account, Alex Jordan">AJ</button>
  </template>

  <!-- default slot: the work area -->
  <RouterView />
</EcoAppShell>`;
const shellReact = `// Link and Outlet from react-router
<EcoAppShell
  rail={rail}
  onRailChange={setRail}
  brand="Ecosphere"
  brandSuffix="Campus"
  where="Requests"
  nav={
    <>
      <EcoNavSection>Overview</EcoNavSection>
      <EcoNavItem as={Link} to="/dashboard" icon="layout-grid-line" label="Dashboard" />
      <EcoNavItem as={Link} to="/search" icon="search-line" label="Search" />
      <EcoNavItem as={Link} to="/saved" icon="contacts-book-line" label="Saved items" />
      <EcoNavSection>Work</EcoNavSection>
      <EcoNavItem as={Link} to="/activity" icon="table-line" label="Activity" />
      <EcoNavItem as={Link} to="/requests" icon="mail-line" label="Requests" count={4} active />
    </>
  }
  topbarEnd={
    <>
      <button className="iconbtn" type="button" data-tip="Notifications" aria-label="Notifications">
        <i className="ri-notification-3-line" aria-hidden="true"></i>
        <span className="iconbtn__dot" aria-hidden="true"></span>
      </button>
      <button className="avatar avatar--sm" type="button" aria-label="Account, Alex Jordan">AJ</button>
    </>
  }
>
  {/* children: the work area */}
  <Outlet />
</EcoAppShell>`;

const navItem = `<EcoNavItem icon="mail-line" label="Requests" href="/requests" active :count="4" />
<!-- with vue-router installed, \`to\` renders through RouterLink and the route match sets the active state -->
<EcoNavItem icon="table-line" label="Activity" :to="{ name: 'activity' }" />`;
const navItemReact = `<EcoNavItem icon="mail-line" label="Requests" href="/requests" active count={4} />
{/* client-side routing: pass the router's link component as \`as\`, and its match as \`active\` */}
<EcoNavItem as={Link} to="/activity" icon="table-line" label="Activity" active={pathname === "/activity"} />`;

const shellRows = [
	{ name: "brand", type: "string", default: '"Ecosphere"', description: "Product name in the lockup. The system ships no logo file: set it in type." },
	{ name: "brandSuffix", type: "string", description: "Qualifier after the name, set in --text-muted (\"Campus\")." },
	{ name: "brandLetter", type: "string", description: "Letter on the 26px accent tile. Defaults to the first letter of brand." },
	{ name: "where", type: "string", description: "Where you are, in the topbar. The #topbar slot replaces it.", react: { description: "Where you are, in the topbar. The topbar prop replaces it." } },
	{ name: "v-model:rail", type: "boolean", default: "false", description: "Collapse to the rail: puts data-rail on body (removed on unmount), which re-points --sidebar-w." },
	{ name: "v-model:open", type: "boolean", default: "false", description: "The off-canvas drawer below 1024px. Escape, the scrim and following a link close it." },
	{ name: "sidebarLabel / navLabel", type: "string", default: '"Main" / "Primary"', description: "Accessible names of the sidebar landmark and the navigation." },
	{ name: "contentTag", type: '"main" | "div"', default: '"main"', description: "Element of the work area. `main` is the screen's main landmark; use `div` only when the slot renders its own `<main>`." },
	{ name: "topbarStyle", type: '"inset" | "island" | "static" | "none"', default: '"inset"', description: "inset (recommended): sticky, transparent at rest, lifts into a floating glass bar once the page scrolls (a lit hairline, no shadow). island: the same, as a centred glass capsule. static: the older in-flow frosted bar. none: no topbar on desktop; #user moves to the sidebar foot beside the rail button, and below 1024px a slim bar keeps the burger." },
	{ name: "userPlacement", type: '"auto" | "sidebar" | "topbar"', default: '"auto"', description: "Where #user goes. auto: the sidebar foot beside the rail button with topbarStyle none, the topbar otherwise. sidebar: always the foot, even with a topbar (a topbar that carries a logo, say). topbar: always the topbar." },
	{ name: "topbarAutoHide", type: "boolean", default: "false", description: "With inset or island: slide the bar away while scrolling down, bring it back on any scroll up. It stays while focus is inside it. Turn it on for the pages that need the room (long reading, long forms), not app-wide: bind it to the route, as in :topbar-auto-hide=\"!!route.meta.autoHide\"." },
	{ name: "scroller", type: "HTMLElement | string | null", default: "null", description: "The element that scrolls (or a selector), for the floating topbar to follow. Omit for the document." },
	{ name: "#banner", type: "slot", description: "A notice about the whole session (signed in as support, read-only access, a trial ending): full width across the page area from the sidebar's edge, above the topbar. An EcoNotice in it sits flush, with no margin or rounded corners.", react: { name: "banner", type: "ReactNode" } },
	{ name: "#user", type: "slot", description: "The signed-in user (avatar, account menu): after #topbar-end, or in the sidebar foot with topbarStyle none or userPlacement sidebar.", react: { name: "user", type: "ReactNode" } },
	{ name: "#brand", type: "slot", description: "Replace the lockup with your own mark.", react: { name: "lockup", type: "ReactNode" } },
	{ name: "#nav", type: "slot", description: "EcoNavSection and EcoNavItem children.", react: { name: "nav", type: "ReactNode" } },
	{ name: "#sidebar-foot", type: "slot", description: "Content in the sidebar foot, before the rail button.", react: { name: "sidebarFoot", type: "ReactNode" } },
	{ name: "#topbar / #topbar-end", type: "slot", description: "Replace topbar__where; controls at the end of the topbar (notifications, account).", react: { name: "topbar / topbarEnd", type: "ReactNode" } },
	{ name: "default", type: "slot", description: "The work area: capped at --content-max, with the --page-x gutter on its left. .work__top, .split, .listpane and .page bring their own spacing; anything else gets the page's top, right and bottom spacing from the work area itself.", react: { name: "children", type: "ReactNode" } },
];

const itemRows = [
	{ name: "label", type: "string", description: "Label, and the rail tooltip (data-label). Required." },
	{ name: "icon", type: "string", description: "RemixIcon name without the ri- prefix." },
	{ name: "href", type: "string", description: "Plain link." },
	{ name: "to", type: "string | RouteLocation", description: "Router destination; uses RouterLink only when the app has vue-router installed.", react: { name: "to / as", type: "string | object / ElementType", description: "as is your router's link component (react-router's Link, Next.js's Link); it gets to (or href) and must render an a. Without as, a string to becomes the href." } },
	{ name: "active", type: "boolean", default: "false", description: "Current page: is-active and aria-current=\"page\". With to, the route match also counts.", react: { description: "Current page: is-active and aria-current=\"page\". With a router, pass its match." } },
	{ name: "exact", type: "boolean", default: "false", description: "With to: only an exact route match is active.", react: false as const },
	{ name: "count", type: "number | string", description: "Count after the label (nav-item__n); hidden in the rail." },
	{ name: "EcoNavSection label", type: "string", description: "Section label between groups (eyebrow navsec); hidden in the rail." },
];
</script>

<template>
	<DocPage
		group="Layout"
		title="App shell"
		summary="Fixed sidebar, floating glass topbar and work area: the frame every Ecosphere screen sits in."
		:components="['EcoAppShell', 'EcoNavItem', 'EcoNavSection']"
	>
		<DemoBlock
			title="App shell"
			description="The brand lockup is type: an accent tile with one letter, then the product name with its qualifier muted. The rail is a layout state on body (data-rail), so one page has one rail: this demo stays expanded, and the button at the foot of this site's own sidebar shows the rail. Below 1024px the sidebar becomes a drawer behind the burger."
			:code="shell"
			:react="shellReact"
			flush
		>
			<div style="transform: translateZ(0); height: 560px; overflow: hidden; width: 100%; background: var(--app-canvas)">
				<EcoAppShell :rail="false" v-model:open="open" brand="Ecosphere" brand-suffix="Campus" :where="current" @update:rail="railTried = true">
					<template #nav>
						<template v-for="g in nav" :key="g.section">
							<EcoNavSection>{{ g.section }}</EcoNavSection>
							<EcoNavItem
								v-for="it in g.items"
								:key="it.label"
								:icon="it.icon"
								:label="it.label"
								:count="it.count"
								href="#"
								:active="current === it.label"
								@click="go($event, it.label)"
							/>
						</template>
					</template>
					<template #topbar-end>
						<button class="iconbtn" type="button" data-tip="Notifications" aria-label="Notifications">
							<i class="ri-notification-3-line" aria-hidden="true"></i>
							<span class="iconbtn__dot" aria-hidden="true"></span>
						</button>
						<button class="avatar avatar--sm" type="button" aria-label="Account, Alex Jordan">AJ</button>
					</template>
					<div class="work__top">
						<div class="hdr">
							<div class="tabs tabs--page" role="tablist" aria-label="Views">
								<button class="tab is-active" role="tab" type="button" aria-selected="true">Open</button>
								<button class="tab" role="tab" type="button" aria-selected="false">Scheduled</button>
								<button class="tab" role="tab" type="button" aria-selected="false">Closed</button>
							</div>
							<div class="hdr__end">
								<EcoButton variant="primary" icon="add-line">New request</EcoButton>
							</div>
						</div>
					</div>
					<p v-if="railTried" class="caption" style="margin: 16px 0 0; color: var(--text-secondary)">
						The rail is body-scoped, so this demo does not collapse. Use the button at the foot of this site's sidebar to see it.
					</p>
				</EcoAppShell>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Topbar styles"
			description="Inset is the default and the recommended topbar. Inset and island stay transparent at rest and lift into frosted glass as the work area scrolls, with a lit hairline in place of a shadow; auto-hide slides the bar away while you read down and brings it back as soon as you scroll up. None drops the topbar and puts the user beside the sidebar's collapse button. Use auto-hide on the pages that need the room, such as long reading or long forms, rather than everywhere. Scroll inside the frame."
			:code="floatCode"
			:react="floatReact"
			flush
		>
			<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 16px; padding: 16px 20px; border-bottom: 1px solid var(--border)">
				<EcoSegmented v-model="style" :options="styleOptions" label="Topbar style" />
				<EcoSwitch v-model="autoHide" label="Auto-hide" :disabled="style !== 'inset' && style !== 'island'" />
			</div>
			<div style="transform: translateZ(0); height: 520px; overflow: hidden; width: 100%; background: var(--app-canvas)">
				<EcoAppShell
					:rail="false"
					brand="Ecosphere"
					brand-suffix="Campus"
					where="Requests"
					:topbar-style="style"
					:topbar-auto-hide="autoHide"
					scroller=".topbar-demo"
					class="topbar-demo"
					style="overflow-y: auto"
				>
					<template #nav>
						<EcoNavSection>Work</EcoNavSection>
						<EcoNavItem icon="layout-grid-line" label="Dashboard" href="#" @click.prevent />
						<EcoNavItem icon="mail-line" label="Requests" href="#" active :count="4" @click.prevent />
					</template>
					<template #topbar-end>
						<button class="iconbtn" type="button" data-tip="Notifications" aria-label="Notifications">
							<i class="ri-notification-3-line" aria-hidden="true"></i>
						</button>
					</template>
					<template #user>
						<button class="avatar avatar--sm" type="button" aria-label="Account, Alex Jordan">AJ</button>
						<span v-if="style === 'none'" class="caption" style="color: var(--text-secondary)">Alex Jordan</span>
					</template>
					<EcoPageHeader eyebrow="Operations" title="Requests" description="Everything waiting on an owner." />
					<div class="card" style="margin-top: 20px; padding: 0">
						<div v-for="(r, i) in demoRows" :key="r" style="display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-bottom: 1px solid var(--border)">
							<span :style="{ width: '28px', height: '28px', borderRadius: '8px', background: `var(--p${(i % 5) + 1})` }"></span>
							<span>{{ r }}</span>
						</div>
					</div>
				</EcoAppShell>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Nav item"
			description="The active item takes a 2px accent bar, never a filled pill. In the rail, each item's label becomes a hover tooltip."
			:code="navItem"
			:react="navItemReact"
		>
			<nav class="sidebar__nav" aria-label="Example" style="width: 224px">
				<EcoNavSection>Work</EcoNavSection>
				<EcoNavItem icon="table-line" label="Activity" href="#" @click.prevent />
				<EcoNavItem icon="mail-line" label="Requests" href="#" active :count="4" @click.prevent />
			</nav>
		</DemoBlock>

		<DemoBlock
			title="User in the sidebar foot, with a topbar"
			description="userPlacement sidebar keeps the topbar (for a logo, a search, actions) and still puts the account beside the rail button. With auto, only topbarStyle none does that."
			:code="placeCode"
			:react="placeReact"
			flush
		>
			<div style="transform: translateZ(0); height: 360px; overflow: hidden; width: 100%; background: var(--app-canvas)">
				<EcoAppShell user-placement="sidebar" brand="Ecosphere" brand-suffix="Campus" where="Requests">
					<template #nav>
						<EcoNavSection>Work</EcoNavSection>
						<EcoNavItem icon="mail-line" label="Requests" href="#" active :count="4" @click.prevent />
					</template>
					<template #user>
						<EcoAccountMenu name="Alex Jordan" detail="Owner" :items="[{ label: 'Profile', icon: 'user-line' }, { type: 'separator' }, { label: 'Sign out', icon: 'logout-box-r-line', danger: true }]" />
					</template>
				</EcoAppShell>
			</div>
		</DemoBlock>

		<p class="body-sm" style="color: var(--text-secondary); max-width: 68ch">
			The sidebar never scrolls as a whole: when the navigation is taller than the window, only the nav scrolls, and the brand
			and the foot (the account and the rail button) stay in view. Put the account in the foot with
			<code>topbarStyle="none"</code> and an <a href="/docs/layout/account-menu">EcoAccountMenu</a> in <code>#user</code>.
		</p>

		<PropsTable title="EcoAppShell" :rows="shellRows" />
		<PropsTable title="EcoNavItem and EcoNavSection" :rows="itemRows" />
	</DocPage>
</template>
