<script setup lang="ts">
/**
 * Masthead — the institution's name where a topbar would be: tall at rest, tightening into a
 * navbar as the page scrolls (the eyebrow collapses, the padding closes, the name drops to
 * 16px over the first 96px). Put the year and term in the eyebrow and nothing else — it is
 * the first thing to disappear. The name truncates rather than wrapping.
 *
 * The stylesheet drives the tightening with a root scroll timeline. When the page scrolls
 * inside a container instead (pass `scroller`), or the browser has no scroll-driven
 * animation, the component drives the same keyframes from the scroll position.
 */
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

defineOptions({ name: "EcoMasthead" });

const props = withDefaults(
	defineProps<{
		/** Institution name (`mast__school`); the `#title` slot overrides it. */
		title?: string;
		/** Year and term (`mast__eyebrow`). */
		eyebrow?: string;
		/** Heading level of the name. */
		as?: "h1" | "h2" | "p";
		/**
		 * The element that scrolls, or a CSS selector for it. Omit for the document; set it when
		 * the masthead sits inside a scrolling pane.
		 */
		scroller?: HTMLElement | string | null;
		/** Pin the tightened state regardless of scroll. */
		tight?: boolean;
		/** Pin the at-rest state regardless of scroll (a static preview of the tall header). */
		rest?: boolean;
	}>(),
	{ as: "h1", scroller: null, tight: false, rest: false },
);

const root = ref<HTMLElement | null>(null);
const inner = ref<HTMLElement | null>(null);
const eyebrowEl = ref<HTMLElement | null>(null);
const nameEl = ref<HTMLElement | null>(null);

let target: HTMLElement | Window | null = null;
let frame = 0;

function supportsTimeline(): boolean {
	return typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("animation-timeline: scroll()");
}

/**
 * Pause the stylesheet's own keyframes and seek them to the scroll progress. Setting the
 * `animation` shorthand inline also resets `animation-timeline`, so the CSS timeline steps aside.
 */
function seek(el: HTMLElement | null, name: string, progress: number) {
	if (!el) return;
	const p = Math.min(Math.max(progress, 0), 1);
	el.style.animation = `${name} 1s linear both paused`;
	el.style.animationDelay = `${-p * 0.999}s`;
}

function scrollTop(): number {
	if (!target) return 0;
	return target instanceof Window ? target.scrollY : target.scrollTop;
}

function update() {
	frame = 0;
	const y = props.tight ? 96 : props.rest ? 0 : scrollTop();
	seek(root.value, "mast-pin", y / 96);
	seek(inner.value, "mast-tight", y / 96);
	seek(eyebrowEl.value, "mast-fade", y / 56);
	seek(nameEl.value, "mast-name", y / 96);
}

function onScroll() {
	if (!frame) frame = requestAnimationFrame(update);
}

function clear() {
	for (const el of [root.value, inner.value, eyebrowEl.value, nameEl.value]) {
		if (el) {
			el.style.animation = "";
			el.style.animationDelay = "";
		}
	}
}

function detach() {
	target?.removeEventListener("scroll", onScroll);
	target = null;
	if (frame) cancelAnimationFrame(frame);
	frame = 0;
}

function attach() {
	detach();
	if (typeof window === "undefined") return;
	const custom = typeof props.scroller === "string" ? document.querySelector<HTMLElement>(props.scroller) : props.scroller;
	// Root scrolling in a browser with scroll timelines: the stylesheet does it all.
	if (!custom && !props.tight && !props.rest && supportsTimeline()) {
		clear();
		return;
	}
	// A pinned state follows nothing: seek the keyframes once and stay put.
	if (props.tight || props.rest) {
		update();
		return;
	}
	target = custom ?? window;
	target.addEventListener("scroll", onScroll, { passive: true });
	update();
}

onMounted(attach);
watch(() => [props.scroller, props.tight, props.rest], attach);
onBeforeUnmount(detach);
</script>

<template>
	<header ref="root" class="mast">
		<div ref="inner" class="mast__in">
			<div class="mast__id">
				<p v-if="eyebrow || $slots.eyebrow" ref="eyebrowEl" class="mast__eyebrow"><slot name="eyebrow">{{ eyebrow }}</slot></p>
				<component :is="as" ref="nameEl" class="mast__school"><slot name="title">{{ title }}</slot></component>
			</div>
			<slot />
		</div>
	</header>
</template>
