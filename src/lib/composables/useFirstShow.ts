import { onBeforeUnmount, onMounted, ref, watch } from "vue";

/**
 * How long the first showing lasts. It covers the longest case: the sixth block's 900ms delay plus
 * a chart's 800ms.
 */
export const FIRST_SHOW_MS = 2000;

/**
 * True while content is being shown for the first time, for an entry animation that must run once.
 * True from the first render when `on()` is true at setup (read once), so server and client markup
 * agree. After mount, once `ready()` is true, it turns false after `FIRST_SHOW_MS` and stays false.
 *
 * The state has to be removed: a CSS animation runs again whenever its element returns from
 * `display:none` or a kept-alive page.
 *
 * Internal: used by EcoFadeIn and the bar, line and donut charts.
 */
export function useFirstShow(on: () => boolean | undefined, ready: () => boolean = () => true) {
	const first = ref(!!on());
	let timer: ReturnType<typeof setTimeout> | undefined;

	function start() {
		if (timer === undefined && ready()) timer = setTimeout(() => (first.value = false), FIRST_SHOW_MS);
	}

	onMounted(() => {
		if (!first.value) return;
		watch(ready, start);
		start();
	});
	onBeforeUnmount(() => clearTimeout(timer));

	return first;
}
