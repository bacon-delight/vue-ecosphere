import { shallowReactive } from "vue";
import type { EcoClosableConfirm, EcoConfirm, EcoConfirmOptions } from "./types";

/** One queued question. Internal: the host reads it, callers only see the promise. */
export interface ConfirmRequest extends EcoConfirmOptions {
	id: number;
	/** The `useConfirm()` function that asked. */
	owner: EcoConfirm;
	/** `onConfirm` is running: the answer was yes, and its end decides. */
	running: boolean;
	resolve: (ok: boolean) => void;
}

/* One shared queue for the app; the first mounted `EcoConfirmHost` shows its head. */
export const confirmQueue = shallowReactive<ConfirmRequest[]>([]);
/* Mounted hosts in mount order. Only the first renders, so a second host never doubles a dialog. */
export const confirmHosts = shallowReactive<symbol[]>([]);
let seq = 0;
let warned = false;

/** Resolve a request and take it off the queue (host only). */
export function settleConfirm(req: ConfirmRequest, ok: boolean): void {
	const i = confirmQueue.indexOf(req);
	if (i >= 0) confirmQueue.splice(i, 1);
	req.resolve(ok);
}

/** Take a request back. The host sees that it left the queue and closes its dialog. */
function withdraw(req: ConfirmRequest): void {
	if (!req.running) return settleConfirm(req, false);
	confirmQueue.splice(confirmQueue.indexOf(req), 1);
}

export function addConfirmHost(id: symbol): void {
	confirmHosts.push(id);
}

/** When the last host goes, nothing can answer what is still queued: those resolve `false`. */
export function removeConfirmHost(id: symbol): void {
	const i = confirmHosts.indexOf(id);
	if (i >= 0) confirmHosts.splice(i, 1);
	if (!confirmHosts.length)
		for (const req of confirmQueue.splice(0)) req.resolve(false);
}

function ask(owner: EcoConfirm, options: EcoConfirmOptions): Promise<boolean> {
	// On the server there is no one to ask.
	if (typeof document === "undefined") return Promise.resolve(false);
	if (!confirmHosts.length) {
		if (!warned) {
			warned = true;
			console.error(
				"[vue-ecosphere] useConfirm() has nowhere to show its dialog. Mount <EcoConfirmHost /> once near the app root.",
			);
		}
		return Promise.resolve(false);
	}
	return new Promise<boolean>((resolve) => {
		confirmQueue.push({ ...options, id: ++seq, owner, running: false, resolve });
	});
}

/**
 * Ask for a confirmation from anywhere; mount one `<EcoConfirmHost />` near the app root to show it.
 * Questions queue and show one at a time.
 *
 * ```ts
 * const confirm = useConfirm();
 * const ok = await confirm({
 *   title: "Delete this report?",
 *   text: "It disappears for everyone. This cannot be undone.",
 *   confirmLabel: "Delete report",
 *   cancelLabel: "Keep it",
 *   danger: true,
 *   onConfirm: () => api.deleteReport(id), // commit shows loading; throw to keep the dialog open
 * });
 * ```
 *
 * Resolves `true` once confirmed (after `onConfirm` succeeds), `false` on Cancel, ×, Escape or the
 * scrim. Without a mounted host it logs one console error and resolves `false`; on the server it
 * resolves `false`.
 *
 * A question stays open when the component that asked goes away, and its answer still arrives.
 * `confirm.close()` takes back what was asked through this `confirm`, and only that:
 *
 * ```ts
 * onBeforeUnmount(confirm.close); // the page goes away
 * watch(schoolId, () => confirm.close()); // or turns to another record
 * ```
 */
export function useConfirm(): EcoClosableConfirm {
	const confirm: EcoConfirm = (options) => ask(confirm, options);
	return Object.assign(confirm, {
		close: () => confirmQueue.filter((req) => req.owner === confirm).forEach(withdraw),
	});
}
