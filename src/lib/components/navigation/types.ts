import type { IconName } from "../../types";
import type { NavTarget } from "../layout/types";

/** One tab in `EcoTabs`. */
export interface EcoTabItem {
	key: string;
	label: string;
	/** Plain count (`tab__n`), or the filled pill when `notify` is set. */
	count?: number | string;
	/** Show the count as `badge--notification`: a count that asks for attention. One tab per row at most. */
	notify?: boolean;
	/** Decorative leading icon. Give every tab one or none. */
	icon?: IconName;
	/** Render the tab as a link to its own view (`nav.tabs` + `a.tab` + `aria-current`). */
	href?: string;
	/**
	 * The tab's route, rendered through vue-router's RouterLink when the app has it installed:
	 * client-side navigation, and the tab is current while its route is active. A string falls back
	 * to a plain link without the router. Takes precedence over `href`.
	 */
	to?: NavTarget;
	disabled?: boolean;
}

/** Layout of `EcoPagination`: `bar` sits inside a table or card footer, `row` under a list, `compact` is prev / position / next. */
export type EcoPaginationForm = "bar" | "row" | "compact";

/**
 * A step's state in `EcoProgressSteps`. `current` is active work; `error` (stopped), `retry`
 * and `stale` (last reported) are still the current step with their own marker.
 */
export type EcoStepState =
	"done" | "current" | "upcoming" | "error" | "retry" | "stale" | "unknown";

export interface EcoStep {
	title: string;
	/** Explicit state. Omit to derive it from `current`: before → done, at → current, after → upcoming. */
	state?: EcoStepState;
	/** Current step only: what the step does (`steps__d`). */
	description?: string;
	/** Current step only: the live count, e.g. "312 of 480 rows read" (`steps__n`). */
	count?: string;
	/** Current step only: real progress for the `bar` (done of total). Never a guess. */
	done?: number;
	total?: number;
	/** Current step only: further reported lines (`steps__x`). */
	details?: string[];
	/** Override the state badge text. */
	badge?: string;
	/** Horizontal only: link a complete step back to its own URL. */
	href?: string;
	/**
	 * Horizontal only: the step's route, rendered through vue-router's RouterLink when the app
	 * has it installed (client-side navigation); a string falls back to a plain link without it.
	 * Takes precedence over `href`.
	 */
	to?: NavTarget;
	/**
	 * Horizontal only: an upcoming step the form lets people skip ahead to. With `href` or `to`
	 * it becomes a link too (numbered marker). Leave it off when the steps must be taken in order.
	 */
	reachable?: boolean;
}

/** One filterable column in `EcoFilterChips`. */
export interface EcoFilterOption {
	label: string;
	value: string | number;
}

export interface EcoFilter {
	key: string;
	/** Column name, e.g. "Status". Include the unit for a range: "Age (days)". */
	label: string;
	/** `options` (checklist, default), `range` (minimum and maximum) or `exact` (one value). */
	kind?: "options" | "range" | "exact";
	options?: EcoFilterOption[];
	/** Plural noun for search and empty text: "owners" → "Search owners…", "No owners match". */
	noun?: string;
	/** Options only: require Apply (for filters where each change costs a slow reload). */
	apply?: boolean;
	/** Exact only: hint under the field. */
	hint?: string;
}

export interface EcoFilterRange {
	min?: number | null;
	max?: number | null;
}

/** Value of one filter: selected option values, a range, or an exact string. */
export type EcoFilterValue = (string | number)[] | EcoFilterRange | string;

export type EcoFilterValues = Record<string, EcoFilterValue | undefined>;
