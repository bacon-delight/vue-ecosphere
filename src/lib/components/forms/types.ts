import type { EcoOption } from "../../types";

/** Props every field-style component shares: they render the `field` wrapper. */
export interface EcoFieldProps {
	/** Field label (`field__l`). */
	label?: string;
	/** Adds the `req` mark after the label. */
	required?: boolean;
	/** One line of help (`field__hint`): the format or the range. */
	hint?: string;
	/** Error text (`field__err`). Replaces the hint while set — never both. */
	error?: string;
	/** Invalid without a message (sets `aria-invalid`). */
	invalid?: boolean;
	/** First field in its container: drops the top margin (`field--first`). */
	first?: boolean;
	disabled?: boolean;
	/** Id for the control; generated when omitted. */
	id?: string;
}

/**
 * EcoSelect's `filter` as a function: whether an option stays listed for the typed query.
 * The query arrives trimmed and is never empty (an empty query lists every option).
 */
export type EcoSelectFilter<V = string | number> = (
	option: EcoOption<V>,
	query: string,
) => boolean;

/** Option for EcoSegmented: `mark` colours the selected option in a register (`on--p` `on--a` `on--l`). */
export interface EcoSegmentedOption<V = string | number> extends EcoOption<V> {
	mark?: "p" | "a" | "l";
}

/** A look for the page: light, dark, or whatever the device is set to. */
export type EcoTheme = "light" | "dark" | "auto";

/** Layout of EcoThemeSwitch: an icon strip, icons with their names, or a labelled row. */
export type EcoThemeSwitchVariant = "icons" | "labels" | "inline";

/** One dial code in EcoPhoneField's menu. */
export interface EcoDialCode {
	/** "+91" */
	code: string;
	/** "India" */
	label?: string;
}

/** Upload state of one file in EcoFileUpload's queue. */
export type EcoFileState =
	"waiting" | "uploading" | "saved" | "failed" | "invalid";

export interface EcoFileStatus {
	state: EcoFileState;
	/** 0–100 while uploading; leave out when the transport reports no progress. */
	progress?: number;
	/** What went wrong, in the reader's terms (shown in `uplist__err`). */
	error?: string;
	/** Badge text override, e.g. "Already saved". */
	label?: string;
}
