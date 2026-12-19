<script setup lang="ts">
import { ref } from "vue";
import { EcoAccountMenu, EcoAppShell, EcoNavItem, EcoNavSection } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const chosen = ref("");
const items = [
	{ label: "Profile", value: "profile", icon: "user-line" },
	{ label: "Settings", value: "settings", icon: "settings-3-line" },
	{ type: "separator" as const },
	{ label: "Sign out", value: "signout", icon: "logout-box-r-line", danger: true },
];

const code = `<EcoAppShell topbar-style="none" where="Requests">
  <template #nav>…</template>
  <template #user>
    <EcoAccountMenu
      name="Alex Jordan"
      detail="Owner"
      :items="[
        { label: 'Profile', value: 'profile', icon: 'user-line' },
        { label: 'Settings', value: 'settings', icon: 'settings-3-line' },
        { type: 'separator' },
        { label: 'Sign out', value: 'signout', icon: 'logout-box-r-line', danger: true },
      ]"
      @select="onAccount"
    />
  </template>
  <RouterView />
</EcoAppShell>`;
const codeReact = `<EcoAppShell
  topbarStyle="none"
  where="Requests"
  nav={…}
  user={
    <EcoAccountMenu
      name="Alex Jordan"
      detail="Owner"
      items={[
        { label: "Profile", value: "profile", icon: "user-line" },
        { label: "Settings", value: "settings", icon: "settings-3-line" },
        { type: "separator" },
        { label: "Sign out", value: "signout", icon: "logout-box-r-line", danger: true },
      ]}
      onSelect={onAccount}
    />
  }
>
  <Outlet />
</EcoAppShell>`;

const rows = [
	{ name: "name", type: "string", description: "The signed-in user's name. Required." },
	{ name: "detail", type: "string", description: "Second line: a role or an email." },
	{ name: "src", type: "string", description: "Avatar photo URL, shown in place of the initials." },
	{ name: "initials", type: "string", description: "Avatar initials. Defaults to the first letters of the first two words of name." },
	{ name: "items", type: "EcoMenuItem[]", description: "The menu's entries, in the shape EcoMenu takes." },
	{ name: "label", type: "string", default: '"Account, <name>"', description: "Accessible name of the button." },
	{ name: "@select", type: "(value: string | number)", description: "An entry was chosen: its value, or its label without one.", react: { name: "onSelect" } },
	{ name: "#head", type: "slot", description: "The menu's header. By default it shows the name and the detail.", react: { name: "head", type: "ReactNode" } },
];
</script>

<template>
	<DocPage
		group="Layout"
		title="Account menu"
		summary="The signed-in user in one compact row: avatar, name over a detail, and a menu of account actions."
		:components="['EcoAccountMenu']"
	>
		<DemoBlock
			title="In the sidebar foot"
			description="With topbarStyle none the #user slot sits in the sidebar foot beside the rail button. The menu opens upward there and downward elsewhere. In the rail only the avatar shows."
			:code="code"
			:react="codeReact"
			flush
		>
			<div style="transform: translateZ(0); height: 420px; overflow: hidden; width: 100%; background: var(--app-canvas)">
				<EcoAppShell topbar-style="none" brand="Ecosphere" brand-suffix="Campus" where="Requests">
					<template #nav>
						<EcoNavSection>Work</EcoNavSection>
						<EcoNavItem icon="table-line" label="Activity" href="#" @click.prevent />
						<EcoNavItem icon="mail-line" label="Requests" href="#" active :count="4" @click.prevent />
					</template>
					<template #user>
						<EcoAccountMenu name="Alex Jordan" detail="Owner" :items="items" @select="chosen = String($event)" />
					</template>
					<p class="body-sm" style="padding: 24px">Chose: {{ chosen || "nothing yet" }}</p>
				</EcoAppShell>
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
