<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import { EcoAppShell, EcoNavItem, EcoNavSection, EcoSegmented } from "vue-ecosphere";
import { DOCS, GROUPS } from "../nav";
import { FRAMEWORKS, framework } from "../framework";
import BirdLogo from "./BirdLogo.vue";
import ThemeSwitch from "./ThemeSwitch.vue";
import DocsSearch from "./DocsSearch.vue";
import { version } from "../../../package.json";

const minor = version.split(".").slice(0, 2).join(".");

// The docs site runs in the system's own frame: EcoAppShell with a collapsible rail.
const route = useRoute();
const rail = ref(false);
const navOpen = ref(false);

const sections = computed(() =>
	GROUPS.map((g) => ({ ...g, items: DOCS.filter((d) => d.group === g.id) })).filter((g) => g.items.length),
);
const current = computed(() => DOCS.find((d) => d.path === route.path));
const groupLabel = computed(() => GROUPS.find((g) => g.id === current.value?.group)?.label);
const fw = computed(() => FRAMEWORKS.find((f) => f.value === framework.value) ?? FRAMEWORKS[0]);
</script>

<template>
	<EcoAppShell
		v-model:rail="rail"
		v-model:open="navOpen"
		class="docs-main"
		topbar-style="inset"
		sidebar-label="Documentation"
		nav-label="Pages"
	>
		<template #brand>
			<RouterLink to="/" class="brand" style="text-decoration: none" aria-label="Ecosphere home">
				<BirdLogo :size="26" />
				<span class="brand__w">Ecosphere <em>{{ minor }}</em></span>
			</RouterLink>
		</template>

		<template #nav>
			<template v-for="s in sections" :key="s.id">
				<EcoNavSection :label="s.label" />
				<EcoNavItem
					v-for="d in s.items"
					:key="d.path"
					:to="d.path"
					:label="d.title"
					:active="route.path === d.path"
				/>
			</template>
		</template>

		<template #topbar>
			<p class="topbar__where">
				<span style="color: var(--text-muted)">{{ groupLabel }}</span>
				<template v-if="current"> / {{ current.title }}</template>
			</p>
		</template>

		<template #topbar-end>
			<DocsSearch />
			<EcoSegmented
				v-model="framework"
				class="docs-fw"
				:options="FRAMEWORKS.map((f) => ({ label: f.label, value: f.value }))"
				label="Framework"
				tight
			/>
			<ThemeSwitch />
			<a class="iconbtn" :href="fw.repo" :aria-label="`${fw.pkg} on GitHub`">
				<i class="ri-github-line" aria-hidden="true"></i>
			</a>
			<a class="iconbtn docs-npm" :href="`https://www.npmjs.com/package/${fw.pkg}`" :aria-label="`${fw.pkg} on npm`">
				<i class="ri-npmjs-line" aria-hidden="true"></i>
			</a>
		</template>

		<div class="page docs-work">
			<RouterView />
		</div>
	</EcoAppShell>
</template>
