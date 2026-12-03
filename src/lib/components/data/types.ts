import type { IconName, StatusTone } from "../../types";

/** Badge tones used by data rows: the shared status tones plus the outlined `quiet` ("Not assessed"). */
export type EcoDataBadgeTone = StatusTone | "quiet";

/** A status badge as data: `{ label: "Pending", tone: "warning" }`. */
export interface EcoDataBadge {
	label: string;
	tone?: EcoDataBadgeTone;
	/** Show the leading `badge__dot` (default `true`). */
	dot?: boolean;
}

/** The `dot1`…`dot6` / `sc1`…`sc6` ramp shared by RowGroup bands and score pills. */
export type EcoScoreStep = 1 | 2 | 3 | 4 | 5 | 6;

/** A link as data. */
export interface EcoDataLink {
	label: string;
	href: string;
}

// ---------------------------------------------------------------- RowGroup

export interface EcoRowItemData {
	id: string | number;
	/** Avatar initials. */
	initials?: string;
	name: string;
	/** Qualifier line under the name. */
	hint?: string;
	/** Score pill text, e.g. "95%". */
	score?: string;
	/** Score ramp step; defaults to the group's tone. */
	scoreTone?: EcoScoreStep;
	status?: EcoDataBadge;
	saved?: boolean;
}

// ---------------------------------------------------------------- Timeline

export interface EcoTimelineEntry {
	title: string;
	/** Date span, e.g. "Jul 2024 – Present · 2 yrs 1 mo". */
	span?: string;
	/** Further meta parts, separated by the dot separators. */
	meta?: string[];
	description?: string;
}

export interface EcoTimelineGroup {
	/** Group date on top, spanning its children. */
	when?: string;
	/** Tile text, e.g. "v4". */
	tile?: string;
	/** Group name (`tl__co`). */
	title: string;
	/** Heading pair line (`tl__h`). */
	heading?: string;
	entries?: EcoTimelineEntry[];
}

export interface EcoTrailStage {
	title: string;
	status?: EcoDataBadge;
	/** Meta line parts such as file, page and row. */
	meta?: string[];
	/** Evidence paragraphs. */
	body?: string[];
	/** Values found at this stage (rendered as a `kv` list). */
	values?: { term: string; detail: string }[];
	/** Where the stage's source opens. Leave it out when there is nothing to open. */
	link?: EcoDataLink;
}

// ---------------------------------------------------------------- Checklist

export interface EcoChecklistStep {
	label: string;
	/** `false` renders `step--miss` with a cross. Default `true`. */
	met?: boolean;
	/** Marks awarded, e.g. "1 / 1". */
	score?: string;
}

export interface EcoBreakdownPart {
	label: string;
	/** The arithmetic, e.g. "10 × 1". */
	formula?: string;
	/** A neutral badge, e.g. "Remember". */
	tag?: string;
	/** The contribution to the total. */
	value: string | number;
}

// ---------------------------------------------------------------- Findings

export type EcoFindingTone = "danger" | "warning" | "success" | "neutral";

export interface EcoFinding {
	tone?: EcoFindingTone;
	/** One plain sentence. Wrap the figure that matters in `**…**` to set it in bold. */
	text: string;
	link?: EcoDataLink;
}

// ---------------------------------------------------------------- Statistics

export interface EcoStatSegment {
	label: string;
	/** Share of the bar (any unit; segments are sized relative to each other). */
	value: number;
	/** Fill colour; defaults to the `--p5`, `--p2`, `--p0` … magnitude ramp. */
	color?: string;
	/** Legend figure; defaults to `${value}%`. */
	display?: string;
}

// ---------------------------------------------------------------- Table

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- `any` lets interface-typed rows in without an index signature.
export type EcoTableRow = Record<string, any>;

export interface EcoTableColumn<R = EcoTableRow> {
	key: string;
	label: string;
	/** Figure column: right-aligned and tabular (`col-num`). */
	numeric?: boolean;
	/** CSS width for the header cell, e.g. "26%" or "120px". */
	width?: string;
	sortable?: boolean;
	/** Action column (`col-act`); its label is visually hidden. */
	action?: boolean;
	/** Hide the header label visually (keeps it for screen readers). */
	srLabel?: boolean;
	/** Value used for sorting; defaults to `row[key]`. */
	sortValue?: (row: R) => string | number | null | undefined;
	/** Text shown in the cell when no `#cell-<key>` slot is given; defaults to `row[key]`. */
	format?: (value: unknown, row: R) => string;
}

export type EcoSortDir = "asc" | "desc";

export interface EcoTableSort {
	key: string;
	dir: EcoSortDir;
}

export type EcoRowKey = string | number;

/** Which rows of a Table or DataTable can open a detail row: all of them, or those the function accepts. */
export type EcoRowExpandable<R = EcoTableRow> = boolean | ((row: R) => boolean);

/** Accessible name of a row's expand toggle: a prefix put before the row's label ("Show details for"), or the whole name from the row. */
export type EcoRowToggleLabel<R = EcoTableRow> = string | ((row: R) => string);

// ---------------------------------------------------------------- Trees

/** Async state of a node's branch (TreeView) or level (TreeTable). */
export type EcoBranchState = "loading" | "error" | "empty";

export interface EcoTreeNode {
	id: string;
	label: string;
	/** The node's own page. Omitted in a `selectable` tree, where the item itself is the control. */
	href?: string;
	/** ID, kind and child count, e.g. "1130 · Branch · 4 depots". */
	meta?: string;
	/** Icon for the mark of a node without a toggle (default `building-4-line`). */
	icon?: IconName;
	badges?: EcoDataBadge[];
	/** The node the reader is on: violet ground, plain label with `aria-current="page"`. */
	current?: boolean;
	/** Part of the ancestor path: a mark instead of a toggle, its branch always shown. */
	path?: boolean;
	/** A note under the meta line. */
	note?: string;
	children?: EcoTreeNode[];
	/** The node has children that are not loaded yet (shows a toggle). */
	hasChildren?: boolean;
	/** Branch state while it loads, fails or comes back empty. */
	state?: EcoBranchState;
	/** Message for the `error` / `empty` / `loading` state. */
	stateText?: string;
	/** "Show more" row at the end of the branch. */
	more?: { message: string; label: string };
	/** In a `selectable` tree, whether this node can be selected (default: leaves only). */
	selectable?: boolean;
}

export interface EcoTreeTableRow {
	id: string;
	/** Cell values keyed by column key. The first column is the name cell. */
	cells: Record<string, unknown>;
	/** The row's own page; the name renders as a link. */
	href?: string;
	/** Second line under the name (`table__s`). */
	sub?: string;
	children?: EcoTreeTableRow[];
	hasChildren?: boolean;
	state?: EcoBranchState;
	stateText?: string;
	more?: { message: string; label: string };
}
