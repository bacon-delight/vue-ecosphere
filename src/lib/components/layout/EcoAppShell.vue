<script setup lang="ts">
/**
 * AppShell — the frame every screen sits in: a fixed sidebar, a topbar, and the work area
 * between them. The brand lockup is type, not an asset: an accent tile with one letter, then
 * the product name with its qualifier muted. Collapsing to the rail is a layout state
 * (`data-rail` on `body`), not a theme. Below 1024px the sidebar becomes an off-canvas
 * drawer opened from the topbar burger.
 */
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
import { useEcoId } from "../../composables/useEcoId";

// Three root nodes (sidebar, scrim, main): extra attributes land on `.main`.
defineOptions({ name: "EcoAppShell", inheritAttrs: false });

const props = withDefaults(
	defineProps<{
		/** Product name in the lockup. */
		brand?: string;
		/** Qualifier after the name, set in `--text-muted` ("Campus"). */
		brandSuffix?: string;
		/** Letter on the accent tile; defaults to the first letter of `brand`. */
		brandLetter?: string;
		/** Where you are, in the topbar (`topbar__where`). The `#topbar` slot replaces it. */
		where?: string;
		/** Accessible name of the sidebar landmark. */
		sidebarLabel?: string;
		/** Accessible name of the primary navigation. */
		navLabel?: string;
		/**
		 * Element of the work area. `main` gives the screen its main landmark; pass `div` only
		 * when the default slot renders its own `<main>`, so there is never more than one.
		 */
		contentTag?: "main" | "div";
	}>(),
	{ brand: "Ecosphere", sidebarLabel: "Main", navLabel: "Primary", contentTag: "main" },
);

/** Collapsed to the rail. Mirrored onto `document.body` as `data-rail`. */
const rail = defineModel<boolean>("rail", { default: false });
/** The off-canvas drawer below 1024px. */
const open = defineModel<boolean>("open", { default: false });

const sidebarId = useEcoId("sidebar");
const letter = computed(() => props.brandLetter ?? props.brand.charAt(0).toUpperCase());
const railLabel = computed(() => (rail.value ? "Expand sidebar" : "Collapse sidebar"));

const sidebarEl = ref<HTMLElement | null>(null);
const burgerEl = ref<HTMLButtonElement | null>(null);

// The rail is a body-scoped state: the stylesheet re-points --sidebar-w under body[data-rail].
let ownsRail = false;
function syncRail(on: boolean) {
	if (typeof document === "undefined") return;
	document.body.toggleAttribute("data-rail", on);
	ownsRail = on;
}
watch(rail, syncRail);
// Mount collapsed only when asked; a shell mounting expanded leaves another shell's rail alone.
if (rail.value) syncRail(true);

function onKey(e: KeyboardEvent) {
	if (e.key === "Escape" && open.value) {
		e.stopPropagation();
		close();
	}
}

function close() {
	open.value = false;
}

// Immediate, so a shell that mounts with the drawer open (`v-model:open` already true) still moves
// focus into it and listens for Escape.
watch(
	open,
	async (isOpen) => {
		if (typeof document === "undefined") return;
		if (isOpen) {
			document.addEventListener("keydown", onKey);
			await nextTick();
			sidebarEl.value?.querySelector<HTMLElement>("a[href], button:not([disabled])")?.focus();
		} else {
			document.removeEventListener("keydown", onKey);
			// Return focus to the burger only if it was inside the drawer.
			if (sidebarEl.value?.contains(document.activeElement)) burgerEl.value?.focus();
		}
	},
	{ immediate: true },
);

/** Following a link inside the drawer closes it. */
function onNavClick(e: MouseEvent) {
	if (open.value && (e.target as HTMLElement | null)?.closest("a")) close();
}

onBeforeUnmount(() => {
	if (typeof document === "undefined") return;
	document.removeEventListener("keydown", onKey);
	if (ownsRail) document.body.removeAttribute("data-rail");
});
</script>

<template>
	<aside
		:id="sidebarId"
		ref="sidebarEl"
		class="sidebar"
		:class="{ 'is-open': open, 'is-rail': rail }"
		:aria-label="sidebarLabel"
	>
		<div class="sidebar__brand">
			<slot name="brand">
				<span class="brand">
					<span class="brand__t" aria-hidden="true">{{ letter }}</span>
					<span class="brand__w">{{ brand }}<template v-if="brandSuffix">{{ " " }}<em>{{ brandSuffix }}</em></template></span>
				</span>
			</slot>
		</div>
		<nav class="sidebar__nav" :aria-label="navLabel" @click="onNavClick">
			<slot name="nav" />
		</nav>
		<div class="sidebar__spacer"></div>
		<div class="sidebar__foot">
			<slot name="sidebar-foot" />
			<button
				class="railbtn"
				type="button"
				:data-tip="railLabel"
				:aria-label="railLabel"
				:aria-expanded="!rail"
				:aria-controls="sidebarId"
				@click="rail = !rail"
			>
				<EcoIcon name="arrow-left-s-line" />
			</button>
		</div>
	</aside>
	<div class="scrim" :class="{ 'is-open': open }" aria-hidden="true" @click="close"></div>
	<div class="main" v-bind="$attrs">
		<header class="topbar">
			<button
				ref="burgerEl"
				class="iconbtn topbar__burger"
				type="button"
				aria-label="Open navigation"
				:aria-expanded="open"
				:aria-controls="sidebarId"
				@click="open = true"
			>
				<EcoIcon name="menu-line" />
			</button>
			<slot name="topbar">
				<p class="topbar__where">{{ where }}</p>
			</slot>
			<slot name="topbar-end" />
		</header>
		<component :is="contentTag" class="work">
			<slot />
		</component>
	</div>
</template>
