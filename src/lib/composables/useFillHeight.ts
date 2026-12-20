import { onBeforeUnmount, onMounted, toValue, watch, type ComponentPublicInstance, type MaybeRefOrGetter } from "vue";

/**
 * How an element fills the page: `"min"` grows it to the bottom of the window and lets longer
 * content grow past it; `"height"` sets exactly that height (never under 320px), so a long table
 * scrolls inside it and its footer stays in view. `false` leaves it alone.
 */
export type EcoFillMode = "min" | "height" | false;

const MIN_HEIGHT = 320;

/** The element whose scrolling shows `el`: the nearest scrolling ancestor, or the page. */
function scrollerOf(el: HTMLElement): HTMLElement {
	for (let a = el.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
		const oy = getComputedStyle(a).overflowY;
		if (oy === "auto" || oy === "scroll") return a;
	}
	return document.documentElement;
}

/** Bottom edge of the content inside `sc` in window coordinates: its in-flow children, then its bottom padding. */
function contentBottom(sc: HTMLElement): number {
	let bottom = 0;
	for (const c of Array.from(sc.children) as HTMLElement[]) {
		const s = getComputedStyle(c);
		if (s.display === "none" || s.position === "fixed" || s.position === "absolute") continue;
		bottom = Math.max(bottom, c.getBoundingClientRect().bottom + (parseFloat(s.marginBottom) || 0));
	}
	return bottom + (parseFloat(getComputedStyle(sc).paddingBottom) || 0);
}

/**
 * The element behind a template ref: the element itself, or a component's root element (a card
 * rendered as `tag="RouterLink"` gives its ref the RouterLink instance). Anything without a style
 * (a fragment's text or comment node) is no element to fill.
 */
function elementOf(value: HTMLElement | ComponentPublicInstance | null | undefined): HTMLElement | null {
	const node = (value && "$el" in value ? value.$el : value) as HTMLElement | null | undefined;
	return node && node.nodeType === 1 && node.style ? node : null;
}

/**
 * Stretch `target` down to the bottom of the window, so a page that only shows a table (or a card)
 * has no empty band under it. Whatever follows it on the page (the page's own bottom spacing, a
 * footer) keeps its room. Re-fits when the window resizes and when the content above it changes.
 * `target` is an element or a component (its root element is used). Only the height this sets is
 * ever taken off again: an element that does not fill keeps its own `height` and `min-height`.
 */
export function useFillHeight(
	target: MaybeRefOrGetter<HTMLElement | ComponentPublicInstance | null | undefined>,
	mode: MaybeRefOrGetter<EcoFillMode>,
) {
	/** The element and property this last set, with the inline value it had before. */
	let set: { el: HTMLElement; prop: "height" | "min-height"; before: string } | undefined;
	function unset() {
		if (!set) return;
		if (set.before) set.el.style.setProperty(set.prop, set.before);
		else set.el.style.removeProperty(set.prop);
		set = undefined;
	}
	function apply(el: HTMLElement, prop: "height" | "min-height", value: string) {
		set = { el, prop, before: el.style.getPropertyValue(prop) };
		el.style.setProperty(prop, value);
	}

	function fit() {
		if (typeof document === "undefined") return;
		unset();
		const el = elementOf(toValue(target));
		if (!el) return;
		const how = toValue(mode);
		if (!how) return;
		const sc = scrollerOf(el);
		const page = sc === document.documentElement;
		const viewTop = page ? 0 : sc.getBoundingClientRect().top + sc.clientTop;
		const viewHeight = page ? document.documentElement.clientHeight : sc.clientHeight;
		const scrolled = page ? window.scrollY || 0 : sc.scrollTop;
		const r = el.getBoundingClientRect();
		const top = r.top - viewTop + scrolled;
		const trailing = Math.max(0, contentBottom(sc) - r.bottom);
		const want = Math.floor(viewHeight - top - trailing);
		if (how === "height") apply(el, "height", `${Math.max(MIN_HEIGHT, want)}px`);
		else if (want > r.height) apply(el, "min-height", `${want}px`);
	}

	let frame = 0;
	function later() {
		if (frame || typeof requestAnimationFrame !== "function") return;
		frame = requestAnimationFrame(() => {
			frame = 0;
			fit();
		});
	}

	let observer: ResizeObserver | undefined;
	function listen(on: boolean) {
		if (typeof window === "undefined") return;
		observer?.disconnect();
		observer = undefined;
		window.removeEventListener("resize", fit);
		if (!on) return;
		window.addEventListener("resize", fit);
		if (typeof ResizeObserver === "function") {
			observer = new ResizeObserver(later);
			const el = elementOf(toValue(target));
			if (el?.parentElement) observer.observe(el.parentElement);
			observer.observe(document.body);
		}
	}

	function refit() {
		listen(!!toValue(mode));
		fit();
	}
	onMounted(refit);
	watch(() => [toValue(mode), toValue(target)], refit, { flush: "post" });
	onBeforeUnmount(() => {
		listen(false);
		if (frame && typeof cancelAnimationFrame === "function") cancelAnimationFrame(frame);
	});

	return { fit };
}
