/**
 * Internal chart plumbing: lay the SVG out at the frame's measured width (a ResizeObserver on
 * `chart__fig`, so type stays at its set size and label thinning works from the real width),
 * text measured in the chart's own font (to cut and space names), and the hover / focus state that opens a ChartTooltip and sets `on` on a `pt`, with the hit areas
 * as a single tab stop.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from "vue";
import type { Measure } from "./utils";

/** Width of the frame in px, or `fallback` until measured (SSR, tests) or when `fixed` is set. */
export function useChartWidth(
	fig: Ref<HTMLElement | null | undefined>,
	fallback: () => number,
	fixed: () => number | undefined,
) {
	const measured = ref(0);
	let ro: ResizeObserver | undefined;
	let observed: HTMLElement | null | undefined;
	/* The figure is not in the DOM while the chart shows its empty state, so observe whichever
	   element the ref holds now: on mount, and again whenever it appears or is replaced. */
	function attach(el: HTMLElement | null | undefined) {
		if (el === observed) return;
		ro?.disconnect();
		ro = undefined;
		observed = el;
		if (typeof ResizeObserver === "undefined" || !el) return;
		ro = new ResizeObserver((entries) => {
			const w = Math.round(entries[0]?.contentRect.width ?? 0);
			if (w > 0 && w !== measured.value) measured.value = w;
		});
		ro.observe(el);
	}
	onMounted(() => attach(fig.value));
	watch(fig, (el) => attach(el), { flush: "post" });
	onBeforeUnmount(() => {
		ro?.disconnect();
		ro = undefined;
	});
	return computed(
		() => fixed() ?? (measured.value > 0 ? measured.value : fallback()),
	);
}

/**
 * Measures a text as a `<text class={cls}>` of the svg would draw it. 0 on the server, before the
 * svg is there and where the browser cannot say. Reactive: a computed that measures runs again
 * once the svg appears and when a web font has loaded.
 */
export function useTextMeasure(svg: Ref<SVGSVGElement | null>, cls: string): Measure {
	const version = ref(0);
	const widths = new Map<string, number>();
	const reset = () => {
		widths.clear();
		version.value++;
	};
	const fonts = () => (typeof document === "undefined" ? undefined : document.fonts);
	onMounted(() => {
		reset();
		fonts()?.addEventListener("loadingdone", reset);
	});
	watch(svg, reset, { flush: "post" });
	onBeforeUnmount(() => fonts()?.removeEventListener("loadingdone", reset));

	return (text) => {
		void version.value;
		const el = svg.value;
		if (!el) return 0;
		const known = widths.get(text);
		if (known) return known;
		const probe = document.createElementNS("http://www.w3.org/2000/svg", "text");
		probe.setAttribute("class", cls);
		probe.textContent = text;
		el.appendChild(probe);
		let width = 0;
		try {
			width = probe.getComputedTextLength?.() ?? 0;
		} catch {
			// Firefox throws for text that is not rendered.
		}
		probe.remove();
		if (width > 0) widths.set(text, width);
		return width;
	};
}

/**
 * Which point is open (hovered or focused), with the handlers each hit area binds. The hit areas
 * are one tab stop (a roving tabindex): `tabindexOf(i)` is 0 for the last one focused (the first
 * at the start) and -1 for the rest, and the arrow keys, Home and End move between them.
 */
export function useChartHover(onChange?: (i: number | null) => void) {
	const active = ref<number | null>(null);
	const roving = ref(0);
	function set(i: number | null) {
		if (active.value === i) return;
		active.value = i;
		onChange?.(i);
	}
	const open = (i: number) => set(i);
	const close = () => set(null);
	/** Focus landed on hit area `i`: it becomes the tab stop and opens. */
	function focus(i: number) {
		roving.value = i;
		open(i);
	}
	/** The tab stop among `count` hit areas (kept in range when the data shrinks). */
	const tabindexOf = (i: number, count: number) => (i === Math.min(Math.max(roving.value, 0), Math.max(count - 1, 0)) ? 0 : -1);
	function onKeydown(e: KeyboardEvent) {
		if (e.key === "Escape") {
			close();
			return;
		}
		const root = e.currentTarget as HTMLElement | null;
		const hits = Array.from(root?.querySelectorAll<SVGElement>("rect[tabindex]") ?? []);
		const cur = hits.indexOf(e.target as SVGElement);
		if (cur < 0 || !hits.length) return;
		let next = -1;
		if (e.key === "ArrowRight" || e.key === "ArrowDown") next = Math.min(cur + 1, hits.length - 1);
		else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = Math.max(cur - 1, 0);
		else if (e.key === "Home") next = 0;
		else if (e.key === "End") next = hits.length - 1;
		if (next < 0) return;
		e.preventDefault();
		roving.value = next;
		hits[next].focus();
	}
	return { active, open, close, focus, tabindexOf, onKeydown };
}
