/** Types for the layout components (AppShell, PageGrid, Hero, Thread, Timetable…). */

/** `cg--2` / `cg--3` card grids, `cg--rail` body + fixed rail, `cg--studio` three panes. */
export type PageGridLayout = "2" | "3" | "rail" | "studio";

/**
 * A router destination for `EcoNavItem`'s `to`. Kept structural so the package does not
 * depend on vue-router: a path string or a route-location object.
 */
export type NavTarget = string | Record<string, unknown>;

import type { EcoFileChipState } from "../display/types";

/** A file that belongs to a message. */
export interface ThreadFile {
	id: string;
	name: string;
	/** Bytes. */
	size?: number;
}

/** A file waiting in the message box. The app uploads it and reports its state here. */
export interface ThreadAttachment {
	id: string;
	name: string;
	/** Bytes. */
	size?: number;
	state?: EcoFileChipState;
	/** Why it failed, in the reader's terms. */
	error?: string;
}

/** One message in an `EcoThread`. Consecutive messages from one side group into a burst. */
export interface ThreadMessage {
	/** Stable key; the index is used when omitted. */
	id?: string | number;
	text: string;
	/** Sent by the viewer: right-aligned, accent bubble (`bubble--me`). */
	mine?: boolean;
	/** Name in the meta line ("Kiara"); defaults to "You" for `mine`. */
	who?: string;
	/** Timestamp shown on the last message of a burst ("9:41 AM"). */
	time?: string;
	/** Avatar initials; defaults to the thread's `initials` (theirs) or `myInitials` (mine). */
	initials?: string;
	/** A muted line under the text (`bubble__note`), e.g. what a reply was based on. */
	note?: string;
	/** This message has content for the thread's `#rich` slot, shown under the text at the pane's width. */
	rich?: boolean;
	/** Files sent with this message, drawn as chips under its text. */
	files?: ThreadFile[];
}

/** A day divider between messages (`chat__day`). */
export interface ThreadDay {
	day: string;
}

export type ThreadItem = ThreadMessage | ThreadDay;

/** Subject colour step for a timetable event: `subj1`…`subj6`. */
export type TimetableSubject = 1 | 2 | 3 | 4 | 5 | 6;

/** A day column header. */
export interface TimetableDay {
	/** Short weekday label ("Mon"). */
	label: string;
	/** Day of the month ("14"). */
	date?: string | number;
	/** Marks the column (`is-today`). */
	today?: boolean;
}

/** One 56px row of the grid: a period or a break. Times are "H:MM" in 24-hour form. */
export interface TimetableRow {
	/** Gutter label ("P1 · 8:00"); defaults to the start time. */
	label?: string;
	start: string;
	end: string;
	/** A non-teaching band across every day (`ttbreak`); a string sets its text. */
	break?: boolean | string;
}

/** A lesson, positioned by its start and end time. */
export interface TimetableEvent {
	id?: string | number;
	/** Index into `days`. */
	day: number;
	start: string;
	end: string;
	/** Subject name (`evt__t`). */
	title: string;
	/** Teacher and room (`evt__h`). */
	hint?: string;
	subject?: TimetableSubject;
	/** A soft clash: a warning glyph in the corner (`is-warn`). */
	warn?: boolean;
	/** A clash that cannot ship: the glyph in danger (`evt--crit`, implies `warn`). */
	crit?: boolean;
	/** The lesson in progress (`is-now`). */
	now?: boolean;
}

/** An empty period as a dashed target (`slot`). */
export interface TimetableSlot {
	day: number;
	start: string;
	end: string;
	/** Defaults to "+ Free". */
	label?: string;
}

/** Where the now-line sits. */
export interface TimetableNow {
	day: number;
	/** "H:MM"; also the label on the line. */
	time: string;
}

/** One entry of an `EcoAccountMenu`: the same shape as an `EcoMenu` item. */
export type { EcoMenuItem as AccountMenuItem } from "../feedback/types";
