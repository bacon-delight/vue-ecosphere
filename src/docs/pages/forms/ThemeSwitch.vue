<script setup lang="ts">
import { ref } from "vue";
import { EcoButton, EcoMenu, EcoThemeSwitch, type EcoTheme } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

// The demos keep their own value, so trying one does not restyle the page being read.
const a = ref<EcoTheme>("light");
const b = ref<EcoTheme>("dark");
const c = ref<EcoTheme>("auto");
const d = ref<EcoTheme>("light");

const account = [{ label: "Profile", value: "profile", icon: "user-line" }];

const icons = `<EcoThemeSwitch v-model="theme" />`;
const iconsReact = `<EcoThemeSwitch value={theme} onChange={setTheme} />`;
const labels = `<EcoThemeSwitch v-model="theme" variant="labels" />`;
const labelsReact = `<EcoThemeSwitch value={theme} onChange={setTheme} variant="labels" />`;
const inline = `<EcoThemeSwitch v-model="theme" variant="inline" />`;
const inlineReact = `<EcoThemeSwitch value={theme} onChange={setTheme} variant="inline" />`;
const inMenu = `<EcoMenu :items="[{ label: 'Profile', value: 'profile', icon: 'user-line' }]">
  <template #trigger="{ attrs }">
    <EcoButton v-bind="attrs">Account</EcoButton>
  </template>
  <template #default="{ close }">
    <EcoThemeSwitch v-model="theme" variant="inline" menu />
    <div class="menu__sep" role="separator" />
    <button class="menu__opt" type="button" role="menuitem" tabindex="-1" @click="close()">
      <EcoIcon name="logout-box-r-line" /><span class="lbl">Sign out</span>
    </button>
  </template>
</EcoMenu>`;
const inMenuReact = `<EcoMenu
  items={[{ label: "Profile", value: "profile", icon: "user-line" }]}
  trigger={({ attrs }) => <EcoButton {...attrs}>Account</EcoButton>}
>
  {({ close }) => (
    <>
      <EcoThemeSwitch value={theme} onChange={setTheme} variant="inline" menu />
      <div className="menu__sep" role="separator" />
      <button className="menu__opt" type="button" role="menuitem" tabIndex={-1} onClick={() => close()}>
        <EcoIcon name="logout-box-r-line" /><span className="lbl">Sign out</span>
      </button>
    </>
  )}
</EcoMenu>`;
const wired = `<script setup lang="ts">
import { EcoThemeSwitch, useEcoTheme } from "vue-ecosphere";

// Reads the stored choice, sets data-theme on <html>, follows the device on "auto".
const { theme } = useEcoTheme({ storageKey: "acme-theme" });
<` + `/script>

<template>
  <EcoThemeSwitch v-model="theme" variant="inline" />
</template>

<!-- index.html, in <head>, so a dark reader never sees a light flash -->
<script>
  try {
    var t = localStorage.getItem("acme-theme");
    if (t === "dark" || t === "auto") document.documentElement.setAttribute("data-theme", t);
  } catch (e) {}
<` + `/script>`;
const wiredReact = `import { EcoThemeSwitch, useEcoTheme } from "react-ecosphere";

function ThemeRow() {
  // Reads the stored choice, sets data-theme on <html>, follows the device on "auto".
  const { theme, setTheme } = useEcoTheme({ storageKey: "acme-theme" });
  return <EcoThemeSwitch value={theme} onChange={setTheme} variant="inline" />;
}

// index.html, in <head>, so a dark reader never sees a light flash
<script>
  try {
    var t = localStorage.getItem("acme-theme");
    if (t === "dark" || t === "auto") document.documentElement.setAttribute("data-theme", t);
  } catch (e) {}
<` + `/script>`;

const rows = [
	{ name: "v-model", type: '"light" | "dark" | "auto"', default: '"light"', description: "The chosen theme. Bind it to useEcoTheme().theme to apply and remember it." },
	{ name: "variant", type: '"icons" | "labels" | "inline"', default: '"icons"', description: "Three icons; icons with their names; or the label on the left and a small icon strip on the right." },
	{ name: "label", type: "string", default: '"Theme"', description: "Name of the group, and the visible label of the inline layout." },
	{ name: "labels", type: "{ light?, dark?, auto? }", description: 'Names of the three choices ("Light", "Dark", "Match device" by default), for another language.' },
	{ name: "block", type: "boolean", default: "false", description: "Fill the container, the three choices sharing the width equally." },
	{ name: "menu", type: "boolean", default: "false", description: "Inside an EcoMenu: the choices become menu entries, reached with the arrow keys." },
	{ name: "disabled", type: "boolean", default: "false", description: "Disable all three choices." },
];
const composable = [
	{ name: "storageKey", type: "string", default: '"ecosphere-theme"', description: "Option. Name the choice is stored under. Callers with the same key share one state.", react: { name: "storageKey" } },
	{ name: "fallback", type: '"light" | "dark" | "auto"', default: '"light"', description: "Option. The theme when nothing is stored.", react: { name: "fallback" } },
	{ name: "cookieDomain", type: "string", description: 'Option. Also keep the choice in a cookie on this domain (".example.com"), so apps on its subdomains share it.', react: { name: "cookieDomain" } },
	{ name: "theme", type: 'Ref<"light" | "dark" | "auto">', description: "Returned. The choice; setting it applies and stores it.", react: { name: "theme" } },
	{ name: "resolved", type: 'Ref<"light" | "dark">', description: "Returned. What is on screen, with auto resolved against the device.", react: { name: "resolved" } },
	{ name: "setTheme(theme)", type: "function", description: "Returned. Choose a theme.", react: { name: "setTheme(theme)" } },
	{ name: "toggleTheme()", type: "function", description: "Returned. The other of light and dark, for a one-tap button.", react: { name: "toggleTheme()" } },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="Theme switch"
		summary="Light, dark or the device's setting, all three visible on one line. Use it wherever the reader picks the look: a settings row, a toolbar, an account menu."
		:components="['EcoThemeSwitch']"
	>
		<DemoBlock title="Icons: the most compact, for a toolbar or under a name" :code="icons" :react="iconsReact" column>
			<div><EcoThemeSwitch v-model="a" /></div>
			<p class="caption">Value: <code class="doc-code-inline">{{ JSON.stringify(a) }}</code>. Each icon is named for assistive tech and on hover.</p>
		</DemoBlock>
		<DemoBlock title="Labels: each icon with its name, nothing to guess" :code="labels" :react="labelsReact">
			<EcoThemeSwitch v-model="b" variant="labels" />
		</DemoBlock>
		<DemoBlock title="Inline: a settings row, the label on the left" :code="inline" :react="inlineReact">
			<div style="width: 264px"><EcoThemeSwitch v-model="c" variant="inline" /></div>
		</DemoBlock>
		<DemoBlock title="In a menu: pass menu, and the arrow keys reach it" :code="inMenu" :react="inMenuReact">
			<EcoMenu :items="account">
				<template #trigger="{ attrs }">
					<EcoButton v-bind="attrs">Account</EcoButton>
				</template>
				<template #default="{ close }">
					<EcoThemeSwitch v-model="d" variant="inline" menu />
					<div class="menu__sep" role="separator" />
					<button class="menu__opt" type="button" role="menuitem" tabindex="-1" @click="close()">
						<i class="ri-logout-box-r-line" aria-hidden="true"></i><span class="lbl">Sign out</span>
					</button>
				</template>
			</EcoMenu>
		</DemoBlock>
		<DemoBlock title="Wired to the page with useEcoTheme" :code="wired" :react="wiredReact">
			<p class="body-sm" style="max-width: 56ch">
				The switch only reports a choice. <code class="doc-code-inline">useEcoTheme()</code> does the rest: it reads the stored
				choice, sets <code class="doc-code-inline">data-theme</code> on the root element, follows the device while the choice is
				<code class="doc-code-inline">"auto"</code>, and remembers a new one.
			</p>
		</DemoBlock>
		<PropsTable :rows="rows" />
		<h2 class="h4" style="margin: 32px 0 12px">useEcoTheme(options)</h2>
		<PropsTable :rows="composable" />
	</DocPage>
</template>
