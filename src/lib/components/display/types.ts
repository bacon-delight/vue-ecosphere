/** Types for the display components (Badge, Avatar, Score, Skeleton, Meter, KeyValue…). */

export type AvatarSize = "xs" | "sm" | "md" | "lg";

/** Score step: 1 is the best match, 6 the weakest (`sc1`…`sc6`). */
export type ScoreLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** Where a file chip's file is: on its way, there, or not. */
export type EcoFileChipState = "uploading" | "ready" | "failed";

export type SkeletonShape = "bar" | "circle" | "row" | "lines";

/** How a labelled skeleton is framed: a whole region, inside a card/section, or one form line. */
export type SkeletonLayout = "block" | "inline" | "line";

export type MeterForm = "bar" | "ring";

/** Colours the fill by state, not by value. Omit it for the neutral accent fill. */
export type MeterState = "ok" | "warn" | "bad";

/** One fact in a key–value list. `null`/`undefined`/`""` renders the muted "Not recorded" dash. */
export interface KeyValueItem {
	term: string;
	value?: string | number | boolean | null;
	/** Tabular figures (`num`) for numbers and identifiers. */
	num?: boolean;
}
