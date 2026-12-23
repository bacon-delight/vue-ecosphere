import type { IconName, ToastTone } from "../../types";

/** One entry in an `EcoMenu`. */
export interface EcoMenuItem {
	/**
	 * - `item` (default): an action (`menuitem`) that runs and closes the menu.
	 * - `checkbox`: toggles membership in `v-model:checked` without closing (`check` box, `on`).
	 * - `radio`: a single choice with a `tick`, sets `v-model:selected` and closes.
	 * - `separator`: a `menu__sep` rule. `head`: a `menu__head` caption.
	 */
	type?: "item" | "checkbox" | "radio" | "separator" | "head";
	label?: string;
	/** A muted second line under the label, on `item`, `checkbox` and `radio` entries. */
	hint?: string;
	/** Value for checkbox/radio entries (defaults to `label`). */
	value?: string | number;
	/** Leading icon (actions only; give every entry one or none). */
	icon?: IconName;
	/** Destructive action, placed last after a separator (`menu__opt--danger`). */
	danger?: boolean;
	disabled?: boolean;
}

export type EcoToastTone = ToastTone;

/** `EcoNotice` status colour. `warning` (the default) is the original look; `info` uses the accent. */
export type EcoNoticeTone = "warning" | "info" | "success" | "danger";

/** Side of the trigger an `EcoTooltip` opens on; `start` / `end` follow the writing direction. */
export type EcoTooltipPlacement = "top" | "bottom" | "start" | "end";

/**
 * Where an EcoTour card sits beside its target; `start` / `end` follow the writing direction. `auto`
 * takes the first of bottom, top, end and start with room.
 */
export type EcoTourPlacement = "auto" | "top" | "bottom" | "start" | "end";

/** One step of an EcoTour. */
export interface EcoTourStep {
	/** The card's heading. */
	title: string;
	/** The card's text. With `audio`, this is the clip's caption. */
	text: string;
	/**
	 * What to point at: a CSS selector (its first visible match), an element, or a function that
	 * returns one. Leave out for a centred card.
	 */
	target?: string | Element | (() => Element | null | undefined) | null;
	placement?: EcoTourPlacement;
	/** URL of a narration clip for this step. */
	audio?: string;
	/** An opening card: left out of "Step n of m". */
	intro?: boolean;
	/** This step's own button labels. */
	nextLabel?: string;
	skipLabel?: string;
}

export interface EcoToastOptions {
	/** A fact, not a sentence: "Rotation failed". */
	title: string;
	/** The consequence: what did not happen and what to do. */
	description?: string;
	/** `accent` (no modifier) is for progress that is neither good nor bad news. */
	tone?: EcoToastTone;
	/** Override the tone's fixed icon (normally leave it). */
	icon?: IconName;
	/** One action link at most. */
	action?: string;
	onAction?: () => void;
	/** Auto-dismiss after this many ms. `0` keeps it until dismissed. Default 6000. */
	duration?: number;
	dismissible?: boolean;
}

export interface EcoToastItem extends EcoToastOptions {
	id: number;
	/** True while the toast plays its exit transition. */
	leaving: boolean;
}

/** One row in `EcoNotifications`. */
export interface EcoNotification {
	id: string | number;
	/** Person or event, e.g. "Grace Kim". */
	title: string;
	/** One line of what happened. */
	text?: string;
	/** Short date, e.g. "Aug 8". */
	date?: string;
	unread?: boolean;
	/** Icon style: reply, follow-up, error or system (`nrow__ico--*`). */
	kind?: "reply" | "fup" | "err" | "sys";
	/** Override the kind's icon. */
	icon?: IconName;
	/** Section heading within the "All" tab (`notif__sec`), and the tab key it belongs to. */
	category?: string;
	/** Optional sub-section heading inside a category tab (e.g. "Needs a follow-up"). */
	section?: string;
}

export interface EcoNotificationTab {
	/** Matches `EcoNotification.category`; the special key `all` shows every row grouped by category. */
	key: string;
	label: string;
	/** Plain count in `tab__n`; omitted = no count. */
	count?: number;
}

/** Formatting commands emitted by `EcoComposeModal`'s toolbar. */
export type EcoComposeFormat =
	"b" | "i" | "u" | "ul" | "ol" | "quote" | "link" | "clear";

/** What `useConfirm()` asks; `<EcoConfirmHost />` renders it as an `EcoDialog`. */
export interface EcoConfirmOptions {
	/** The question, as the dialog title: "Delete this report?". */
	title: string;
	/** The dialog subtitle: what happens, and for a destructive action what is lost. */
	text?: string;
	/** The commit button. Required: name the consequence ("Delete report"), never "OK". */
	confirmLabel: string;
	/** The button that backs out. Default "Cancel"; "Keep it" reads better beside a deletion. */
	cancelLabel?: string;
	/** The commit becomes `btn--danger`. */
	danger?: boolean;
	/**
	 * Runs on commit. The commit button shows its spinner and the dialog cannot be dismissed
	 * meanwhile. When it settles the dialog closes and the promise resolves `true`; when it throws
	 * the dialog stays open for a retry or a cancel, and reporting the error is up to you.
	 */
	onConfirm?: () => unknown;
}

/** Asks a question: resolves `true` once confirmed, `false` otherwise. */
export type EcoConfirm = (options: EcoConfirmOptions) => Promise<boolean>;

/** The function `useConfirm()` returns: it asks, and can take back what was asked through it. */
export interface EcoClosableConfirm extends EcoConfirm {
	/**
	 * Withdraw every question asked through this function that is still open, shown or waiting: it
	 * leaves the screen and resolves `false`. Questions asked elsewhere stay. Where `onConfirm` is
	 * already running, only the dialog goes; the promise resolves once that work has ended.
	 */
	close: () => void;
}
