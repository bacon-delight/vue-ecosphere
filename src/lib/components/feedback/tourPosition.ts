/**
 * Internal geometry for `EcoTour`: where the step card goes and what the spotlight cuts out.
 * Pure functions in viewport pixels, so they are safe on the server and portable to other ports.
 */

export interface TourRect {
	top: number;
	left: number;
	width: number;
	height: number;
}
export interface TourSize {
	width: number;
	height: number;
}
export type TourSide =
	"top" | "bottom" | "start" | "end" | "center" | "dock-top" | "dock-bottom";
export type TourPlacement = "auto" | "top" | "bottom" | "start" | "end";

/** Sides tried in order when the requested one does not fit. */
const SIDES = ["bottom", "top", "end", "start"] as const;

const clamp = (value: number, min: number, max: number) =>
	Math.max(min, Math.min(value, max));

/**
 * Where the card goes. `target` null means no target. `start` and `end` follow the writing
 * direction: with `rtl`, start is the right side.
 */
export function placeTour(
	target: TourRect | null,
	card: TourSize,
	viewport: TourSize,
	placement: TourPlacement = "auto",
	opts: { gap?: number; margin?: number; narrow?: number; rtl?: boolean } = {},
): { top: number; left: number; side: TourSide } {
	const { gap = 12, margin = 12, narrow = 640, rtl = false } = opts;
	const centred = {
		top: (viewport.height - card.height) / 2,
		left: (viewport.width - card.width) / 2,
		side: "center" as const,
	};
	if (!target) return centred;

	const midX = target.left + target.width / 2;
	const midY = target.top + target.height / 2;

	// Narrow screens: dock to the edge away from the target.
	if (viewport.width < narrow)
		return midY < viewport.height / 2
			? {
					top: viewport.height - card.height - margin,
					left: margin,
					side: "dock-bottom",
				}
			: { top: margin, left: margin, side: "dock-top" };

	const needHeight = card.height + gap + margin;
	const needWidth = card.width + gap + margin;
	const fitsLeft = target.left >= needWidth;
	const fitsRight = viewport.width - (target.left + target.width) >= needWidth;
	const fits = {
		bottom: viewport.height - (target.top + target.height) >= needHeight,
		top: target.top >= needHeight,
		end: rtl ? fitsLeft : fitsRight,
		start: rtl ? fitsRight : fitsLeft,
	};
	const order = placement === "auto" ? SIDES : [placement, ...SIDES];
	const side = order.find((s) => fits[s]);
	if (!side) return centred;

	// Centred on the target along the other axis.
	const toTheLeft = {
		top: midY - card.height / 2,
		left: target.left - gap - card.width,
	};
	const toTheRight = {
		top: midY - card.height / 2,
		left: target.left + target.width + gap,
	};
	const at = {
		bottom: {
			top: target.top + target.height + gap,
			left: midX - card.width / 2,
		},
		top: {
			top: target.top - gap - card.height,
			left: midX - card.width / 2,
		},
		end: rtl ? toTheLeft : toTheRight,
		start: rtl ? toTheRight : toTheLeft,
	}[side];

	return {
		top: clamp(at.top, margin, viewport.height - card.height - margin),
		left: clamp(at.left, margin, viewport.width - card.width - margin),
		side,
	};
}

/** The cut-out: the target grown by `pad` and clipped to the viewport. */
export function holeRect(
	target: TourRect,
	viewport: TourSize,
	pad = 6,
): TourRect {
	const top = clamp(target.top - pad, 0, viewport.height);
	const left = clamp(target.left - pad, 0, viewport.width);
	const bottom = clamp(target.top + target.height + pad, 0, viewport.height);
	const right = clamp(target.left + target.width + pad, 0, viewport.width);
	return { top, left, width: right - left, height: bottom - top };
}
