/**
 * Internal helpers shared by the feedback overlays (Dialog, Drawer, ComposeModal, Tour, Menu, Toast).
 * Not exported from the package: each component exposes its behaviour through v-model.
 */
import { nextTick, onBeforeUnmount, ref, watch, type Ref } from "vue";

/** Matches the artifact's `--dur-state` (340ms): how long a closing overlay stays mounted. */
export const STATE_MS = 340;

const FOCUSABLE =
	'a[href],area[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';

export function focusables(root: HTMLElement): HTMLElement[] {
	return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
		(el) =>
			!el.hasAttribute("hidden") &&
			!el.closest("[hidden]") &&
			el.getAttribute("aria-hidden") !== "true",
	);
}

/** Run on the next frame (falls back to a timeout where rAF is missing, e.g. some test DOMs). */
export function nextFrame(cb: () => void): void {
	if (typeof requestAnimationFrame === "function")
		requestAnimationFrame(() => cb());
	else setTimeout(cb, 16);
}

const KEY_EVENTS = ["keydown", "keypress", "keyup"] as const;

/* The keys that are down, known before any panel opens: only a key held since then can answer it. */
const held = new Set<string>();
/* The latest `keyup`, which still belongs to the press it ends. */
let release: KeyboardEvent | undefined;
if (typeof window !== "undefined") {
	window.addEventListener("keydown", (e) => held.add(e.key), true);
	window.addEventListener(
		"keyup",
		(e) => {
			release = e;
			// While Cmd is down, a Mac sends no `keyup` for the other keys.
			if (e.key === "Meta") held.clear();
			else held.delete(e.key);
		},
		true,
	);
	// The `keyup` goes to another window.
	window.addEventListener("blur", () => held.clear());
}

/**
 * Keeps the press of Enter or Space that opened a panel from answering it. The panel takes the focus
 * while the key is still down, and the browser sends the rest of that press (`keypress`, the repeats
 * of a held key, `keyup`) to the button that now has it, which counts as a click. So those events
 * are dropped until the key is up, or has gone down anew since `start()`. Any other `keypress` gets
 * through: software that types for a person may send it with an unnamed `keydown`, or with none.
 * `holds` is the panel. In `trigger`, which may keep the focus, only the repeats are dropped, so an
 * Enter there still submits its form.
 */
export function openingPress(
	holds: (el: Element) => boolean,
	trigger: (el: Element) => boolean = () => false,
) {
	const pressed = new Set<string>();
	function onKey(e: KeyboardEvent) {
		if (e.type === "keydown" && !e.repeat && (e.key === "Unidentified" || e.key === "Process")) pressed.add("Enter").add(" ");
		if (e.key !== "Enter" && e.key !== " ") return;
		if (e.type === "keydown" && !e.repeat) pressed.add(e.key);
		if (!held.has(e.key) && e !== release) return;
		if (pressed.has(e.key) || !(e.target instanceof Element)) return;
		if (!holds(e.target) && !(e.type === "keydown" && trigger(e.target))) return;
		e.preventDefault();
		e.stopPropagation();
	}
	function stop() {
		if (typeof window === "undefined") return;
		// On the window, the first stop of every event: a panel opened by a keydown never hears that one.
		for (const type of KEY_EVENTS) window.removeEventListener(type, onKey, true);
	}
	function start() {
		if (typeof window === "undefined") return;
		pressed.clear();
		for (const type of KEY_EVENTS) window.addEventListener(type, onKey, true);
	}
	return { start, stop };
}

/* Body scroll lock, counted so nested modals unlock only when the last one closes. */
let locks = 0;
let savedOverflow = "";
function lockScroll() {
	if (typeof document === "undefined") return;
	if (locks++ === 0) {
		savedOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
	}
}
function unlockScroll() {
	if (typeof document === "undefined" || locks === 0) return;
	if (--locks === 0) document.body.style.overflow = savedOverflow;
}

interface Modal {
	panel: Ref<HTMLElement | null>;
	/** What had focus when it opened, and gets it back. */
	returnTo: HTMLElement | null;
	raisable: boolean;
	onTop: Ref<boolean>;
	focusFirst: () => void;
}
/* The open modals, the top-most last: only that one answers Escape and traps Tab. */
const stack: Modal[] = [];
const topmost = (): Modal | undefined => stack[stack.length - 1];
/* Put `modal` on top of the stack, or take it out. */
function restack(modal: Modal, on: boolean) {
	const i = stack.indexOf(modal);
	if (i >= 0) stack.splice(i, 1);
	if (on) stack.push(modal);
	for (const m of stack) m.onTop.value = m === topmost();
}
const holds = (modal: Modal, el: Element | null) => !!el && !!modal.panel.value?.contains(el);

/*
 * Modals open and close like brackets, so each may return focus to where it came from. One that was
 * raised may close before or after those it was raised over: whichever would return focus into the
 * one that is closing takes over where that one came from.
 */
function handOver(closing: Modal) {
	for (const m of stack) {
		if (!(m.raisable || closing.raisable) || !m.returnTo || holds(m, closing.returnTo)) continue;
		if (!m.returnTo.isConnected || holds(closing, m.returnTo)) m.returnTo = closing.returnTo;
	}
}

export interface ModalOverlayOptions {
	/** Called on Escape (and by the caller on scrim clicks). */
	onEscape: () => void;
	/** Selector of elements to skip when choosing the first focus target (e.g. the × button). */
	skipInitial?: string;
	lockScroll?: boolean;
	/** It calls `raise()`, so it and the modals around it may close in any order. */
	raisable?: boolean;
}

/**
 * Mount/animate/trap lifecycle for a modal panel.
 * `rendered` keeps the DOM alive through the exit transition; `shown` drives the `is-open` class.
 * `onTop` is false while another modal is over it; `raise()` puts it back on top (needs `raisable`).
 */
export function useModalOverlay(
	open: Ref<boolean>,
	panel: Ref<HTMLElement | null>,
	opts: ModalOverlayOptions,
) {
	const rendered = ref(false);
	const shown = ref(false);
	const onTop = ref(true);
	const self: Modal = { panel, returnTo: null, raisable: !!opts.raisable, onTop, focusFirst };
	let hideTimer: ReturnType<typeof setTimeout> | undefined;
	let active = false;
	const opening = openingPress((el) => holds(self, el));

	function onKeydown(e: KeyboardEvent) {
		if (topmost() !== self) return;
		if (e.key === "Escape") {
			// A control inside the modal (an open select or menu) already used this Escape to close itself.
			if (e.defaultPrevented) return;
			e.preventDefault();
			opts.onEscape();
			return;
		}
		if (e.key === "Tab" && panel.value) {
			const items = focusables(panel.value);
			if (!items.length) {
				e.preventDefault();
				panel.value.focus();
				return;
			}
			const first = items[0];
			const last = items[items.length - 1];
			const current = document.activeElement as HTMLElement | null;
			if (
				e.shiftKey &&
				(current === first || !panel.value.contains(current))
			) {
				e.preventDefault();
				last.focus();
			} else if (
				!e.shiftKey &&
				(current === last || !panel.value.contains(current))
			) {
				e.preventDefault();
				first.focus();
			}
		}
	}

	function focusFirst() {
		const el = panel.value;
		if (!el) return;
		const auto = el.querySelector<HTMLElement>("[autofocus]");
		const all = focusables(el);
		const skip = opts.skipInitial;
		const target =
			auto ??
			(skip ? all.find((x) => !x.matches(skip)) : undefined) ??
			all[0] ??
			el;
		target.focus({ preventScroll: true });
	}

	function activate() {
		if (active) return;
		active = true;
		clearTimeout(hideTimer);
		self.returnTo = (document.activeElement as HTMLElement | null) ?? null;
		rendered.value = true;
		restack(self, true);
		document.addEventListener("keydown", onKeydown);
		opening.start();
		if (opts.lockScroll !== false) lockScroll();
		nextTick(() => {
			nextFrame(() => {
				if (!active) return;
				shown.value = true;
				// A panel that is `visibility: hidden` until `is-open` (the drawer) could not take the
				// focus below, so it gets it now, unless another modal has opened over it.
				nextTick(() => {
					if (active && topmost() === self && !holds(self, document.activeElement)) focusFirst();
				});
			});
			focusFirst();
		});
	}

	function returnFocus() {
		const { returnTo } = self;
		const back =
			returnTo &&
			typeof returnTo.focus === "function" &&
			document.contains(returnTo)
				? returnTo
				: null;
		const top = topmost();
		if (top && (top.raisable || opts.raisable)) {
			// What is still open keeps the focus, or gets it: never the page behind it.
			if (holds(top, document.activeElement)) return;
			if (!holds(top, back)) return top.focusFirst();
		}
		back?.focus({ preventScroll: true });
	}

	function deactivate() {
		if (!active) return;
		active = false;
		shown.value = false;
		restack(self, false);
		handOver(self);
		document.removeEventListener("keydown", onKeydown);
		opening.stop();
		if (opts.lockScroll !== false) unlockScroll();
		returnFocus();
		self.returnTo = null;
		hideTimer = setTimeout(() => {
			if (!active) rendered.value = false;
		}, STATE_MS);
	}

	watch(
		open,
		(v) => {
			if (typeof document === "undefined") return;
			if (v) activate();
			else deactivate();
		},
		{ immediate: true },
	);

	onBeforeUnmount(() => {
		clearTimeout(hideTimer);
		if (active) {
			active = false;
			restack(self, false);
			handOver(self);
			document.removeEventListener("keydown", onKeydown);
			opening.stop();
			if (opts.lockScroll !== false) unlockScroll();
		}
	});

	/** Put it above the modals opened since, or only above one that holds `within`. */
	function raise(within?: Element) {
		if (active && (!within || holds(topmost()!, within))) restack(self, true);
	}

	return { rendered, shown, onTop, raise };
}

/**
 * Keep a panel inside the viewport: if it would stick out of either side, nudge it back by that
 * much, so an open menu never makes a narrow page scroll sideways. In an app shell the left limit
 * is the page area's edge, not the window's: the sidebar lies over whatever reaches under it. Sets
 * the `translate` property, which leaves the panel's own open transition (a `transform`) alone.
 */
export function fitToViewport(panel: HTMLElement | null | undefined, margin = 8): void {
	if (!panel || typeof document === "undefined") return;
	panel.style.removeProperty("translate");
	const r = panel.getBoundingClientRect();
	const vw = document.documentElement.clientWidth;
	if (!r.width || !vw) return;
	const page = panel.closest<HTMLElement>(".main > .work");
	const min = Math.max(0, page ? page.getBoundingClientRect().left : 0) + margin;
	let dx = 0;
	if (r.right > vw - margin) dx = vw - margin - r.right;
	if (r.left + dx < min) dx = min - r.left;
	if (Math.round(dx)) panel.style.setProperty("translate", `${Math.round(dx)}px 0`);
}

/**
 * The box a `position: fixed` child of `parent` is placed against, in viewport coordinates: the
 * padding box of an ancestor that holds fixed descendants (a transformed dialog, a card with layout
 * containment), or `null` for the viewport. It is measured, with a fixed box that fills it, not read
 * from the ancestors' styles: browsers differ on which properties make such an ancestor (a
 * `container-type` one is in some and not in others), and a wrong guess moves the panel by that
 * ancestor's place on the page.
 */
function fixedBox(parent: HTMLElement): DOMRect | null {
	const probe = document.createElement("div");
	probe.style.cssText =
		"position:fixed;inset:0;width:auto;height:auto;margin:0;border:0;padding:0;transform:none;visibility:hidden;pointer-events:none";
	parent.appendChild(probe);
	const box = probe.getBoundingClientRect();
	probe.remove();
	// No box where nothing is laid out (a test DOM): the viewport's coordinates are used.
	return box.width || box.height ? box : null;
}

const FLOAT_PROPS = ["position", "top", "bottom", "left", "width", "min-width"];

/**
 * Float an open menu panel above every scroll area that holds it (a table, a dialog body): it is
 * laid out once where its stylesheet puts it, then fixed at that left edge and width, under its
 * trigger, or over it when there is more room above. A panel that fits neither way keeps the side
 * with more room and shortens its scrolling list to fit. Its DOM stays where it is, so focus,
 * outside clicks and a modal's focus trap work as before.
 */
export function floatPanel(panel: HTMLElement | null | undefined, margin = 8): void {
	if (!panel || typeof document === "undefined") return;
	const st = panel.style;
	FLOAT_PROPS.forEach((p) => st.removeProperty(p));
	st.removeProperty("translate");
	const list = panel.querySelector<HTMLElement>(".menu__list,.menu__scroll");
	list?.style.removeProperty("max-height");

	const anchor = (panel.offsetParent as HTMLElement | null) ?? panel.parentElement;
	if (!anchor) return;
	const r = panel.getBoundingClientRect();
	const a = anchor.getBoundingClientRect();
	const vh = document.documentElement.clientHeight;
	if (!r.width || !r.height || !vh) return;

	// Which side the stylesheet opens it on, and how far from the trigger (`top: calc(100% + 8px)`).
	const cs = getComputedStyle(panel);
	const usedTop = parseFloat(cs.top);
	const downward = !(usedTop < 0);
	const sideGap = downward ? usedTop - anchor.clientHeight : parseFloat(cs.bottom) - anchor.clientHeight;
	const gap = sideGap >= 0 && sideGap <= 24 ? sideGap : 8;

	const below = vh - margin - (a.bottom + gap);
	const above = a.top - gap - margin;
	const fits = (room: number) => r.height <= room;
	const down = downward ? fits(below) || below >= above : !(fits(above) || above >= below);
	const room = down ? below : above;
	if (list && r.height > room) {
		const lh = list.getBoundingClientRect().height;
		if (lh) list.style.maxHeight = `${Math.max(96, Math.floor(lh - (r.height - room)))}px`;
	}

	// Coordinates of the box `position: fixed` resolves against: the viewport, or an ancestor that
	// holds fixed descendants, such as an open dialog.
	const box = panel.parentElement ? fixedBox(panel.parentElement) : null;
	const ox = box ? box.left : 0;
	const oy = box ? box.top : 0;
	const bottomEdge = box ? box.bottom : vh;
	st.position = "fixed";
	st.left = `${Math.round(r.left - ox)}px`;
	st.width = `${Math.round(r.width)}px`;
	// Percentages (a select menu's `min-width: max(100%, 180px)`) would now resolve against the window.
	st.minWidth = st.width;
	if (down) {
		st.top = `${Math.round(a.bottom + gap - oy)}px`;
		st.bottom = "auto";
	} else {
		st.top = "auto";
		st.bottom = `${Math.round(bottomEdge - (a.top - gap))}px`;
	}
}

/** The open panels a popover root can hold. */
const OPEN_PANELS = ".menu.is-open,.menu[data-open],.notif.is-open";

/**
 * Fit the open panel inside `root` to the viewport each time `open` changes to something truthy,
 * and again while the window resizes or anything scrolls. A menu panel floats over the scroll
 * areas that hold it (`floatPanel`); every panel is then kept inside the viewport's width.
 * `open` may be a flag or the key of the panel that is open.
 */
export function useViewportFit(open: Ref<unknown>, root: Ref<HTMLElement | null | undefined>) {
	const fit = () =>
		root.value?.querySelectorAll<HTMLElement>(OPEN_PANELS).forEach((panel) => {
			if (panel.classList.contains("menu")) floatPanel(panel);
			fitToViewport(panel);
		});
	let frame = 0;
	function onScroll(e: Event) {
		// Scrolling the menu's own list moves nothing else.
		const t = e.target;
		if (t instanceof Node && root.value?.querySelector(OPEN_PANELS)?.contains(t)) return;
		if (frame) return;
		frame = 1;
		nextFrame(() => {
			frame = 0;
			fit();
		});
	}
	function listen(on: boolean) {
		if (typeof window === "undefined") return;
		if (on) {
			window.addEventListener("resize", fit);
			document.addEventListener("scroll", onScroll, true);
		} else {
			window.removeEventListener("resize", fit);
			document.removeEventListener("scroll", onScroll, true);
		}
	}
	watch(
		open,
		(v) => {
			listen(!!v);
			if (v) nextTick(fit);
		},
		// Immediate, for a panel that is open when it mounts.
		{ flush: "post", immediate: true },
	);
	onBeforeUnmount(() => listen(false));
}

/**
 * `openingPress` for a popover: `root` holds the trigger and the open panel. `open` may be a flag or
 * the key of the panel that is open.
 */
export function useOpeningPress(open: Ref<unknown>, root: Ref<HTMLElement | null | undefined>) {
	const inRoot = (el: Element) => !!root.value?.contains(el);
	const { start, stop } = openingPress((el) => inRoot(el) && !!el.closest(OPEN_PANELS), inRoot);
	// At once, before the panel takes the focus.
	watch(open, (v) => (v ? start() : stop()), { flush: "sync", immediate: true });
	onBeforeUnmount(stop);
}

/** Close a popover when a pointer goes down outside `root`. Active only while `open` is true. */
export function useOutsideClick(
	open: Ref<boolean>,
	root: Ref<HTMLElement | null>,
	onOutside: () => void,
) {
	function handler(e: Event) {
		const el = root.value;
		if (el && e.target instanceof Node && !el.contains(e.target))
			onOutside();
	}
	watch(
		open,
		(v) => {
			if (typeof document === "undefined") return;
			if (v)
				setTimeout(
					() =>
						open.value &&
						document.addEventListener("pointerdown", handler, true),
					0,
				);
			else document.removeEventListener("pointerdown", handler, true);
		},
		{ immediate: true },
	);
	onBeforeUnmount(() => {
		if (typeof document !== "undefined")
			document.removeEventListener("pointerdown", handler, true);
	});
}

/** Arrow / Home / End movement between the enabled items of a list. Returns true when handled. */
export function moveFocus(items: HTMLElement[], key: string): boolean {
	if (!items.length) return false;
	const i = items.indexOf(document.activeElement as HTMLElement);
	let n = -1;
	if (key === "ArrowDown") n = i < 0 ? 0 : (i + 1) % items.length;
	else if (key === "ArrowUp")
		n = i < 0 ? items.length - 1 : (i - 1 + items.length) % items.length;
	else if (key === "Home") n = 0;
	else if (key === "End") n = items.length - 1;
	if (n < 0) return false;
	items[n].focus();
	return true;
}
