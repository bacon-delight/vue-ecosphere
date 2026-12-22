/**
 * Internal to `EcoTour`: what can be seen of a step's target. These read layout and styles and write
 * nothing, so the tour can call them every frame.
 */
import type { TourRect } from "./tourPosition";

/** It has a box. It may still be scrolled away, or parked outside the window. */
export function hasBox(el: Element): boolean {
	if (!el.isConnected || !el.getClientRects().length) return false;
	const { width, height } = el.getBoundingClientRect();
	return width > 0 && height > 0;
}

/** The first match that can be seen: a copy of it for another screen size may come first. */
export function firstVisible(selector: string): Element | null {
	const boxed = Array.from(document.querySelectorAll(selector)).filter(hasBox);
	// None is visible while the panel that holds it is about to slide in.
	return boxed.find((el) => getComputedStyle(el).visibility !== "hidden") ?? boxed[0] ?? null;
}

const parentOf = (el: Element): Element | null =>
	el.assignedSlot ?? el.parentElement ?? (el.getRootNode() as ShadowRoot).host ?? null;

const set = (value: string | undefined) => !!value && value !== "none";
/** Whether a box holds its fixed and absolute descendants, positioned or not. */
const holdsFixed = (css: CSSStyleDeclaration) =>
	set(css.transform) ||
	set(css.translate) ||
	set(css.scale) ||
	set(css.rotate) ||
	set(css.perspective) ||
	set(css.filter) ||
	set(css.backdropFilter) ||
	/paint|layout|strict|content/.test(css.contain) ||
	/transform|translate|scale|rotate|perspective|filter/.test(css.willChange);
const cuts = (overflow: string) => /auto|scroll|hidden|clip/.test(overflow);

/** What a target can be seen through: the window, less what each box around it that clips takes off. */
function opening(el: Element) {
	const open = { top: 0, left: 0, right: window.innerWidth, bottom: window.innerHeight };
	let { position } = getComputedStyle(el);
	// The body's own overflow is the window's.
	for (let box = parentOf(el); box && box !== document.body && box !== document.documentElement; box = parentOf(box)) {
		const css = getComputedStyle(box);
		if (css.display === "contents") continue;
		// Out of the flow, it is clipped only from the box it is placed against outwards.
		const placed = position === "fixed" || (position === "absolute" && css.position === "static");
		if (placed && !holdsFixed(css)) continue;
		position = css.position;
		if (css.display === "inline") continue;
		const painted = /paint|strict|content/.test(css.contain);
		const across = painted || cuts(css.overflowX);
		const down = painted || cuts(css.overflowY);
		if (!across && !down) continue;
		const r = box.getBoundingClientRect();
		// Inside its borders and scrollbars.
		const html = box instanceof HTMLElement ? box : null;
		if (across) {
			const before = html?.clientLeft ?? 0;
			open.left = Math.max(open.left, r.left + before);
			open.right = Math.min(open.right, r.right - (html ? html.offsetWidth - html.clientWidth - before : 0));
		}
		if (down) {
			const before = html?.clientTop ?? 0;
			open.top = Math.max(open.top, r.top + before);
			open.bottom = Math.min(open.bottom, r.bottom - (html ? html.offsetHeight - html.clientHeight - before : 0));
		}
	}
	return open;
}

export interface TourSight {
	/** The part of the target that shows, or `null` when none does. */
	seen: TourRect | null;
	/** Part of it is out of sight above or below, or to a side. */
	cutDown: boolean;
	cutAcross: boolean;
}

/** What shows of a target, wherever it is scrolled to. */
export function sight(el: Element): TourSight {
	const r = el.getBoundingClientRect();
	const open = opening(el);
	const top = Math.max(r.top, open.top);
	const left = Math.max(r.left, open.left);
	const width = Math.min(r.right, open.right) - left;
	const height = Math.min(r.bottom, open.bottom) - top;
	return {
		seen: width > 0 && height > 0 ? { top, left, width, height } : null,
		// A fraction of a pixel is rounding.
		cutDown: height < r.height - 1,
		cutAcross: width < r.width - 1,
	};
}

/** Whether something else is painted over the middle of the part that shows: a floating bar, say. */
export function covered(el: Element, { top, left, width, height }: TourRect): boolean {
	const root = el.getRootNode() as Document | ShadowRoot;
	const over = root
		.elementsFromPoint?.(left + width / 2, top + height / 2)
		.find((x) => !x.closest(".tour, .tour__scrim, .tour__hole"));
	return !!over && !over.contains(el) && !el.contains(over);
}
