/**
 * Internal helpers shared by the feedback overlays (Dialog, Drawer, ComposeModal, Menu, Toast).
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

/* Only the top-most modal answers Escape and traps Tab. */
const stack: symbol[] = [];

export interface ModalOverlayOptions {
	/** Called on Escape (and by the caller on scrim clicks). */
	onEscape: () => void;
	/** Selector of elements to skip when choosing the first focus target (e.g. the × button). */
	skipInitial?: string;
	lockScroll?: boolean;
}

/**
 * Mount/animate/trap lifecycle for a modal panel.
 * `rendered` keeps the DOM alive through the exit transition; `shown` drives the `is-open` class.
 */
export function useModalOverlay(
	open: Ref<boolean>,
	panel: Ref<HTMLElement | null>,
	opts: ModalOverlayOptions,
) {
	const rendered = ref(false);
	const shown = ref(false);
	const id = Symbol("eco-modal");
	let returnTo: HTMLElement | null = null;
	let hideTimer: ReturnType<typeof setTimeout> | undefined;
	let active = false;

	function onKeydown(e: KeyboardEvent) {
		if (stack[stack.length - 1] !== id) return;
		if (e.key === "Escape") {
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

	function activate() {
		if (active) return;
		active = true;
		clearTimeout(hideTimer);
		returnTo = (document.activeElement as HTMLElement | null) ?? null;
		rendered.value = true;
		stack.push(id);
		document.addEventListener("keydown", onKeydown);
		if (opts.lockScroll !== false) lockScroll();
		nextTick(() => {
			nextFrame(() => {
				if (!active) return;
				shown.value = true;
			});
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
		});
	}

	function deactivate() {
		if (!active) return;
		active = false;
		shown.value = false;
		const i = stack.indexOf(id);
		if (i >= 0) stack.splice(i, 1);
		document.removeEventListener("keydown", onKeydown);
		if (opts.lockScroll !== false) unlockScroll();
		if (
			returnTo &&
			typeof returnTo.focus === "function" &&
			document.contains(returnTo)
		) {
			returnTo.focus({ preventScroll: true });
		}
		returnTo = null;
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
			const i = stack.indexOf(id);
			if (i >= 0) stack.splice(i, 1);
			document.removeEventListener("keydown", onKeydown);
			if (opts.lockScroll !== false) unlockScroll();
		}
	});

	return { rendered, shown };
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
