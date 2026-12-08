import { nextTick, onBeforeUnmount, watch, type Ref } from "vue";
import { useViewportFit } from "../feedback/overlay";

const FOCUSABLE = "input,button,select,textarea,a[href],[tabindex]";

/**
 * Internal: outside-click and focus-return behaviour shared by the forms popovers
 * (Select, SelectButton, CycleSelect, DatePicker, TimePicker, PhoneField), which also keeps the
 * open panel inside the viewport.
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

	return { close };
}

/** Scroll an element into view inside its scrolling list, if the platform supports it. */
export function scrollIntoList(el: Element | null | undefined) {
	(el as HTMLElement | null | undefined)?.scrollIntoView?.({
		block: "nearest",
	});
}
