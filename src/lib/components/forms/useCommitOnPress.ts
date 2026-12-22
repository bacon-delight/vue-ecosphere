import { computed, onBeforeUnmount, ref, type Ref } from "vue";

const EVENTS = ["pointerdown", "pointercancel", "mousedown", "click"] as const;
/* The end of a press. A drag sends no `mouseup`; a key is there in case nothing else came. */
const ENDS = ["mouseup", "dragend", "keydown"] as const;

/**
 * Internal: commit typed text when something outside the field is pressed, before the click arrives.
 * Leaving the field commits it too, but Safari may keep the focus in the field when a button is
 * tapped, and a Save tapped right after typing would then find the old value.
 * It happens on `mousedown`, the moment at which other browsers move the focus. On a touch screen
 * that is once the finger is up and what it hit is settled, just before the click. On `pointerdown`
 * the finger is still on the glass: a question opened by the commit would be answered, or a
 * button that moved up would be hit, by the same tap; and a scroll would commit too. A `click` whose
 * `mousedown` the page suppressed (by preventing `pointerdown`) commits as well; one made by a script does not.
 * Call `start` with the input's `focus` event and `stop` when it is left. `own` is what belongs to
 * the field (its calendar or list); without it that is the input alone.
 * `steady` is for what the commit shows or takes away under the field: it waits for the end of the
 * press, or the button would move away under the pointer and the browser would send no click.
 */
export function useCommitOnPress(commit: () => void, own?: Ref<HTMLElement | null>) {
	let input: HTMLElement | null = null;
	let pressed = false;
	const down = ref(false);

	function onPress(e: Event) {
		// Not every browser sends a `blur` when the field is taken off the page (`KeepAlive`).
		if (!input?.matches(":focus")) return stop();
		if (e.type === "pointerdown") pressed = true;
		else if (e.type === "pointercancel") pressed = false;
		else if (e.type === "mousedown" || pressed) {
			pressed = false;
			if (e.composedPath().includes(own?.value ?? input)) return;
			if (e.type === "mousedown") hold(true);
			commit();
		}
	}
	function hold(on: boolean) {
		down.value = on;
		for (const type of ENDS) {
			if (on) window.addEventListener(type, onEnd, true);
			else window.removeEventListener(type, onEnd, true);
		}
	}
	// The click follows the `mouseup` at once.
	const onEnd = () => void setTimeout(hold, 0, false);
	const steady = <T>(source: () => T) => computed<T>((old) => (down.value ? (old as T) : source()));
	function start(e: FocusEvent) {
		stop();
		input = e.target as HTMLElement;
		// On the window, the first stop of every event: nothing in the page hears the press before.
		for (const type of EVENTS) window.addEventListener(type, onPress, true);
	}
	function stop() {
		if (!input) return;
		input = null;
		pressed = false;
		for (const type of EVENTS) window.removeEventListener(type, onPress, true);
	}

	onBeforeUnmount(() => {
		stop();
		if (down.value) hold(false);
	});
	return { start, stop, steady };
}
