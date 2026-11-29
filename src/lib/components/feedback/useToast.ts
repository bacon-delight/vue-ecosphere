import { readonly, shallowReactive } from "vue";
import type { EcoToastItem, EcoToastOptions } from "./types";
import { STATE_MS } from "./overlay";

/** Default auto-dismiss delay in ms. */
export const TOAST_DURATION = 6000;

/* One shared queue for the app; `EcoToaster` renders it. */
const queue = shallowReactive<EcoToastItem[]>([]);
const timers = new Map<number, ReturnType<typeof setTimeout>>();
let seq = 0;

function remove(id: number) {
	const i = queue.findIndex((t) => t.id === id);
	if (i >= 0) queue.splice(i, 1);
}

function dismiss(id: number) {
	clearTimeout(timers.get(id));
	timers.delete(id);
	const i = queue.findIndex((t) => t.id === id);
	if (i < 0 || queue[i].leaving) return;
	queue.splice(i, 1, { ...queue[i], leaving: true });
	setTimeout(() => remove(id), STATE_MS);
}

function push(options: EcoToastOptions): number {
	const id = ++seq;
	queue.push({
		dismissible: true,
		tone: "accent",
		...options,
		id,
		leaving: false,
	});
	const ms = options.duration ?? TOAST_DURATION;
	if (ms > 0)
		timers.set(
			id,
			setTimeout(() => dismiss(id), ms),
		);
	return id;
}

function clear() {
	for (const t of [...queue]) dismiss(t.id);
}

type Shortcut = (
	title: string,
	options?: Omit<EcoToastOptions, "title" | "tone">,
) => number;
const tone =
	(t: EcoToastOptions["tone"]): Shortcut =>
	(title, options) =>
		push({ ...options, title, tone: t });

/**
 * Push toasts from anywhere; mount one `<EcoToaster />` near the app root to show them.
 *
 * ```ts
 * const toast = useToast();
 * toast.success("Destination added", { description: "Primary cluster is receiving traffic." });
 * ```
 */
export function useToast() {
	return {
		/** The live queue, oldest first. */
		toasts: readonly(queue) as readonly Readonly<EcoToastItem>[],
		push,
		dismiss,
		clear,
		success: tone("success"),
		warning: tone("warning"),
		danger: tone("danger"),
		info: tone("info"),
		/** The accent rule, for progress that is neither good nor bad news. */
		accent: tone("accent"),
	};
}
