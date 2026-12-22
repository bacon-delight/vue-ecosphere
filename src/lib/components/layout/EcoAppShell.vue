<script setup lang="ts">
/**
 * AppShell — the frame every screen sits in: a fixed sidebar, a topbar, and the work area
 * between them. The brand lockup is type, not an asset: an accent tile with one letter, then
 * the product name with its qualifier muted. Collapsing to the rail is a layout state
 * (`data-rail` on `body`), not a theme. Below 1024px the sidebar becomes an off-canvas
 * drawer opened from the topbar burger.
 *
 * The topbar has four styles. `inset`, the default and the recommended one, sticks to the top:
 * transparent at rest, it lifts into a floating glass bar once the page scrolls, with a lit
 * hairline instead of a shadow. `island` does the same as a centred glass capsule, and `static`
 * is the older in-flow bar with a frosted veil. `topbarAutoHide` slides a floating bar away while
 * you scroll down and brings it back the moment you scroll up: turn it on for the pages that need
 * the room (long reading, long forms), not app-wide. `none` drops the topbar on desktop: the `#user` slot moves to the
 * sidebar foot, beside the rail button (below 1024px a slim bar keeps the burger).
 *
 * `#banner` is for a notice about the whole session, not one page (signed in as support, a
 * read-only workspace, a trial ending): it runs the full width of the page area, from the
 * sidebar's edge to the window's, above the topbar, and an `EcoNotice` in it loses its own
 * margin and rounded corners so it sits flush.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useSlots, watch } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
import { useEcoId } from "../../composables/useEcoId";
import { openingPress } from "../feedback/overlay";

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
		/**
		 * Topbar style: `inset` (default, recommended: lifts into a floating glass bar on scroll),
		 * `island` (lifts into a centred glass capsule), `static` (in flow, frosted) or `none` (no
		 * topbar on desktop; the `#user` slot sits in the sidebar foot).
		 */
		topbarStyle?: "static" | "inset" | "island" | "none";
		/**
		 * Where the `#user` slot goes. `auto` (default): the sidebar foot beside the rail button when
		 * `topbarStyle` is `none`, the end of the topbar otherwise. `sidebar`: always the foot, even
		 * with a topbar. `topbar`: always the topbar.
		 */
		userPlacement?: "auto" | "sidebar" | "topbar";
		/**
		 * With `inset` or `island`: hide the bar while scrolling down, show it on any scroll up.
		 * Turn it on per page (long reading, long forms), for example from the route's meta.
		 */
		topbarAutoHide?: boolean;
		/**
		 * The element that scrolls, or a CSS selector for it, for the floating topbar to follow.
		 * Omit for the document.
		 */
		scroller?: HTMLElement | string | null;
	}>(),
	{
		brand: "Ecosphere",
		sidebarLabel: "Main",
		navLabel: "Primary",
		contentTag: "main",
		topbarStyle: "inset",
		userPlacement: "auto",
		topbarAutoHide: false,
		scroller: null,
	},
);

/** `#user`: the signed-in user (avatar, account menu): end of the topbar, or the sidebar foot with `topbarStyle="none"` or `userPlacement="sidebar"`. */
const slots = useSlots();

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

/* The press that opened the drawer, held down, does not follow its first link. */
const opening = openingPress((el) => !!sidebarEl.value?.contains(el));

// Immediate, so a shell that mounts with the drawer open (`v-model:open` already true) still moves
// focus into it and listens for Escape.
watch(
	open,
	async (isOpen) => {
		if (typeof document === "undefined") return;
		if (isOpen) {
			document.addEventListener("keydown", onKey);
			opening.start();
			await nextTick();
			sidebarEl.value?.querySelector<HTMLElement>("a[href], button:not([disabled])")?.focus();
		} else {
			document.removeEventListener("keydown", onKey);
			opening.stop();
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

/* Floating topbar: lifted once the page leaves the top; hidden while scrolling down. */
/** Whether `#user` sits in the sidebar foot (else in the topbar). */
const userInSidebar = computed(() =>
	props.userPlacement === "sidebar" || (props.userPlacement === "auto" && props.topbarStyle === "none"),
);
const floating = computed(() => props.topbarStyle === "inset" || props.topbarStyle === "island");
const lifted = ref(false);
const hidden = ref(false);
let target: HTMLElement | Window | null = null;
let lastY = 0;
let frame = 0;

function scrollY(): number {
	if (!target) return 0;
	return target instanceof Window ? target.scrollY : target.scrollTop;
}

function onScrollFrame() {
	frame = 0;
	const y = scrollY();
	const dy = y - lastY;
	lifted.value = y > 8;
	if (!props.topbarAutoHide || y <= 8) hidden.value = false;
	else if (dy > 6 && y > 160) hidden.value = true;
	else if (dy < -4) hidden.value = false;
	lastY = y;
}

function onScroll() {
	if (!frame) frame = requestAnimationFrame(onScrollFrame);
}

function detachScroll() {
	target?.removeEventListener("scroll", onScroll);
	target = null;
	if (frame) cancelAnimationFrame(frame);
	frame = 0;
}

function attachScroll() {
	detachScroll();
	lifted.value = false;
	hidden.value = false;
	if (typeof window === "undefined" || !floating.value) return;
	const custom = typeof props.scroller === "string" ? document.querySelector<HTMLElement>(props.scroller) : props.scroller;
	target = custom ?? window;
	target.addEventListener("scroll", onScroll, { passive: true });
	lastY = scrollY();
	lifted.value = lastY > 8;
}

onMounted(attachScroll);
watch(() => [props.topbarStyle, props.scroller], attachScroll);
watch(
	() => props.topbarAutoHide,
	(on) => {
		if (!on) hidden.value = false;
	},
);

const topbarClass = computed(() => ({
	[`topbar--${props.topbarStyle}`]: props.topbarStyle !== "static",
	"is-lifted": floating.value && lifted.value,
	"is-hidden": floating.value && hidden.value,
}));

onBeforeUnmount(() => {
	detachScroll();
	if (typeof document === "undefined") return;
	document.removeEventListener("keydown", onKey);
	opening.stop();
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
			<div v-if="userInSidebar && slots.user" class="sidebar__me">
				<div class="sidebar__user"><slot name="user" /></div>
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
			<button
				v-else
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
		<div v-if="slots.banner" class="main__banner"><slot name="banner" /></div>
		<header class="topbar" :class="topbarClass">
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
			<slot v-if="!userInSidebar" name="user" />
		</header>
		<component :is="contentTag" class="work">
			<slot />
		</component>
	</div>
</template>
