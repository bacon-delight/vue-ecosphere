/** A RemixIcon name without the `ri-` prefix, e.g. `"add-line"`, `"search-line"`. */
export type IconName = string;

export type StatusTone =
	"success" | "warning" | "danger" | "accent" | "neutral";

export type ToastTone = "success" | "warning" | "danger" | "info" | "accent";

/** One option in a choice control (Select, Segmented, ChoicePills, Menu…). */
export interface EcoOption<V = string | number> {
	label: string;
	value: V;
	/** Optional count shown inside the option (Segmented, Tabs). */
	count?: number;
	icon?: IconName;
	disabled?: boolean;
	/** Secondary text (Select, Menu). */
	hint?: string;
}
