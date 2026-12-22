import { nextTick, onBeforeUnmount, watch, type Ref } from "vue";
import { useOpeningPress, useViewportFit } from "../feedback/overlay";

const FOCUSABLE = "input,button,select,textarea,a[href],[tabindex]";

/**
 * Internal: outside-click and focus-return behaviour shared by the forms popovers
 * (Select, SelectButton, CycleSelect, DatePicker, TimePicker, PhoneField), which also keeps the
 * open panel inside the viewport and keeps the press that opened it from choosing in it.
 * `root` wraps both the trigger and the panel; `trigger` gets focus back on close.
 */
export function usePopover(
	open: Ref<boolean>,
	root: Ref<HTMLElement | null | undefined>,
	trigger: Ref<HTMLElement | null | undefined>,
) {
	function close(returnFocus = true) {
		if (!open.value) return;
		open.value = false;
		if (returnFocus) nextTick(() => trigger.value?.focus());
	}

	function onPointerDown(e: PointerEvent | MouseEvent) {
		const target = e.target as Element | null;
		if (!root.value || !target || root.value.contains(target)) return;
		// Return focus to the trigger unless the click lands on something that takes focus itself.
		close(!target.closest?.(FOCUSABLE));
	}

	function listen(on: boolean) {
		if (typeof document === "undefined") return;
		if (on) document.addEventListener("mousedown", onPointerDown, true);
		else document.removeEventListener("mousedown", onPointerDown, true);
	}

	watch(open, (v) => listen(v), { immediate: true });
	onBeforeUnmount(() => listen(false));
	useViewportFit(open, root);
	useOpeningPress(open, root);

	return { close };
}

/**
 * Scroll an option into view inside its own list. Only the list moves: `scrollIntoView` would also
 * scroll every area around it, a table or a dialog body, under the open menu.
 */
export function scrollIntoList(el: Element | null | undefined) {
	const item = el as HTMLElement | null | undefined;
	// The nearest scrolling ancestor inside the panel (a time picker nests its options in groups).
	let list = item?.parentElement;
	while (list && !/auto|scroll/.test(getComputedStyle(list).overflowY)) {
		if (list.classList.contains("menu")) return;
		list = list.parentElement;
	}
	if (!item || !list) return;
	const l = list.getBoundingClientRect();
	const i = item.getBoundingClientRect();
	if (i.top < l.top) list.scrollTop -= l.top - i.top;
	else if (i.bottom > l.bottom) list.scrollTop += i.bottom - l.bottom;
}
