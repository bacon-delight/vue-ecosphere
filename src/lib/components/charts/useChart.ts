/**
 * Internal chart plumbing: lay the SVG out at the frame's measured width (a ResizeObserver on
 * `chart__fig`, so type stays at its set size and label thinning works from the real width),
 * and the hover / focus state that opens a ChartTooltip and sets `on` on a `pt`.
 */
import { computed, onBeforeUnmount, onMounted, ref, type Ref } from "vue";

/** Width of the frame in px, or `fallback` until measured (SSR, tests) or when `fixed` is set. */
export function useChartWidth(
	fig: Ref<HTMLElement | null | undefined>,
	fallback: () => number,
	fixed: () => number | undefined,
) {
	const measured = ref(0);
	let ro: ResizeObserver | undefined;
	onMounted(() => {
		if (typeof ResizeObserver === "undefined" || !fig.value) return;
		ro = new ResizeObserver((entries) => {
			const w = Math.round(entries[0]?.contentRect.width ?? 0);
			if (w > 0 && w !== measured.value) measured.value = w;
		});
		ro.observe(fig.value);
	});
	onBeforeUnmount(() => ro?.disconnect());
	return computed(
		() => fixed() ?? (measured.value > 0 ? measured.value : fallback()),
	);
}

/** Which point is open (hovered or focused), with the handlers each hit area binds. */
export function useChartHover(onChange?: (i: number | null) => void) {
	const active = ref<number | null>(null);
	function set(i: number | null) {
		if (active.value === i) return;
		active.value = i;
		onChange?.(i);
	}
	const open = (i: number) => set(i);
	const close = () => set(null);
	function onKeydown(e: KeyboardEvent) {
		if (e.key === "Escape") close();
	}
	return { active, open, close, onKeydown };
}
