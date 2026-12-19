/** Types for the chart components (BarChart, LineChart, AreaChart, PieChart, ChartTooltip…). */
import type { NavTarget } from "../layout/types";

/**
 * A series slot: `1`…`6` map to `s1`…`s6` (`--cat-1`…`--cat-6`, in fixed order),
 * `"rest"` to `s-rest` (`--p1`, the context colour beside one emphasised mark).
 */
export type ChartSlot = 1 | 2 | 3 | 4 | 5 | 6 | "rest";

/** Formats a number for display: a cap label, a tick, a tooltip figure. */
export type ChartFormat = (value: number) => string;

/** One named series of values, one value per label. `null` is a gap, never a zero. */
export interface ChartSeries {
	name: string;
	values: (number | null)[];
	/** Slot override. Defaults to the series' position (`s1`, `s2`…). */
	slot?: ChartSlot;
}

/** One row of a `ChartTooltip` card. Without `slot` it is a plain figure, such as a change. */
export interface ChartTooltipRow {
	label: string;
	value: string;
	slot?: ChartSlot;
	/** The key the chart itself uses: a swatch for bars and areas, a line key for lines. */
	key?: "sw" | "key";
}

/** Everything one `ChartTooltip` card shows. */
export interface ChartTooltipData {
	/** The period: "October 2026", "Version 3". */
	title: string;
	/** Headline figure. Leave out when the rows do not add up to one amount. */
	total?: string;
	/** Unit after the total: "total", "per unit". */
	unit?: string;
	rows?: ChartTooltipRow[];
	/** One line of context: "Held until 1 July 2024". */
	note?: string;
}

/** Where the mark sits, in px relative to `chart__fig`: its centre, half its width, its data end. */
export interface ChartAnchor {
	x: number;
	y: number;
	/** Half the mark's width, so the card clears the bar (default 0). */
	half?: number;
}

/** BarChart forms; each answers a different question. */
export type BarChartForm =
	"columns" | "ghost" | "stacked" | "horizontal" | "emphasis";

/** One slice of a pie or donut. */
export interface ChartSlice {
	label: string;
	value: number;
	slot?: ChartSlot;
}

/** One shape on a radar: a value per axis on the shared scale. */
export interface RadarSeries {
	name: string;
	values: number[];
	slot?: ChartSlot;
}

/** One change on a step line: an effective date or a version, and the value from then on. */
export interface StepPoint {
	/** Short axis label. Defaults to the formatted date ("Mar 2021") or is the version ("v1"). */
	label?: string;
	/** Effective date. When every point has one, x is proportional to time. */
	date?: Date | string;
	value: number;
	/** Long title for the tooltip and the hit label: "From 1 March 2021", "Version 1". */
	title?: string;
}

/** One period of a diverging chart. Both amounts are positive numbers. */
export interface DivergingDatum {
	/** Month label on the first axis line ("May"). */
	label: string;
	over: number;
	under: number;
	/** Year, printed on the second axis line where it changes. */
	year?: string | number;
	/** Long title for the tooltip and the hit label ("May 2025"). */
	title?: string;
}

/** One ranked row of a BarList. */
export interface BarListItem {
	name: string;
	/** One line of metadata: "412 products · 18,240 orders". */
	detail?: string;
	value: number;
	/** Formatted value; defaults to `valueFormat(value)`. */
	display?: string;
	/** Share of the whole, as text ("38.2%") or a 0–100 number. Computed from `total` when omitted. */
	share?: string | number;
	/** Makes the name a link. */
	href?: string;
	/**
	 * The name's route: rendered through vue-router's RouterLink when the app has it installed
	 * (client-side navigation, `aria-current="page"` on the current page), taking precedence over
	 * `href`. Without the router, `href` or a string `to` is a plain link.
	 */
	to?: NavTarget;
}

/** One entry of a chart legend. */
export interface ChartLegendItem {
	label: string;
	/** Slot class (`s1`, `s-rest`…) or none. */
	cls?: string;
	n?: string;
	key?: "sw" | "key";
	style?: string;
}
