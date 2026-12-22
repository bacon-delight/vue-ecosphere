import { onBeforeUnmount, onMounted, ref, watch, type Ref } from "vue";

/**
 * True while `el` holds more than it shows, in either direction. A scroll container with nothing
 * focusable inside cannot be scrolled from the keyboard, so its owner puts it in the tab order
 * while this is true. False until measured (SSR, tests without layout).
 *
 * `content`, when given, is what the container shows: a change to it measures again, for content
 * that is rewritten or gains children in place.
 *
 * Internal: used by EcoTable, EcoThread and EcoTour.
 */
export function useScrollable(el: Ref<HTMLElement | null | undefined>, content?: () => unknown) {
	const scrollable = ref(false);
	let ro: ResizeObserver | undefined;

	function measure() {
		const e = el.value;
		scrollable.value = !!e && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1);
	}
	/* The container changes size with the page, its content with the data: watch both. */
	function attach() {
		ro?.disconnect();
		ro = undefined;
		const e = el.value;
		measure();
		if (!e || typeof ResizeObserver === "undefined") return;
		ro = new ResizeObserver(measure);
		ro.observe(e);
		for (const child of Array.from(e.children)) ro.observe(child);
	}

	onMounted(attach);
	watch(el, attach, { flush: "post" });
	if (content) watch(content, attach, { flush: "post" });
	onBeforeUnmount(() => ro?.disconnect());

	return scrollable;
}
