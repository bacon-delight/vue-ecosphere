import { describe, expect, it } from "vitest";
import { holeRect, placeTour } from "../src/lib/components/feedback/tourPosition";

const VP = { width: 1200, height: 800 };
const CARD = { width: 320, height: 160 };

describe("placeTour", () => {
	it("centres the card when there is no target", () => {
		expect(placeTour(null, CARD, VP)).toEqual({ top: 320, left: 440, side: "center" });
	});
	it("goes below the target when there is room", () => {
		expect(placeTour({ top: 100, left: 500, width: 200, height: 40 }, CARD, VP)).toEqual({ top: 152, left: 440, side: "bottom" });
	});
	it("flips above when below does not fit", () => {
		expect(placeTour({ top: 700, left: 500, width: 200, height: 40 }, CARD, VP)).toEqual({ top: 528, left: 440, side: "top" });
	});
	it("keeps the card inside the margin", () => {
		expect(placeTour({ top: 300, left: 0, width: 240, height: 40 }, CARD, VP)).toEqual({ top: 352, left: 12, side: "bottom" });
	});
	it("honours a requested side that fits", () => {
		expect(placeTour({ top: 300, left: 0, width: 240, height: 40 }, CARD, VP, "end")).toEqual({ top: 240, left: 252, side: "end" });
	});
	it("ignores a requested side that does not fit", () => {
		expect(placeTour({ top: 100, left: 1000, width: 100, height: 40 }, CARD, VP, "end").side).toBe("bottom");
	});
	it("puts start on the left and end on the right", () => {
		const target = { top: 300, left: 500, width: 200, height: 40 };
		expect(placeTour(target, CARD, VP, "start")).toEqual({ top: 240, left: 168, side: "start" });
		expect(placeTour(target, CARD, VP, "end")).toEqual({ top: 240, left: 712, side: "end" });
	});
	it("swaps start and end where text runs right to left", () => {
		const target = { top: 300, left: 500, width: 200, height: 40 };
		expect(placeTour(target, CARD, VP, "start", { rtl: true })).toEqual({ top: 240, left: 712, side: "start" });
		expect(placeTour(target, CARD, VP, "end", { rtl: true })).toEqual({ top: 240, left: 168, side: "end" });
	});
	it("tries end before start in either direction", () => {
		const tall = { top: 20, left: 500, width: 200, height: 760 };
		expect(placeTour(tall, CARD, VP)).toMatchObject({ left: 712, side: "end" });
		expect(placeTour(tall, CARD, VP, "auto", { rtl: true })).toMatchObject({ left: 168, side: "end" });
		// No room at the end, the left edge here.
		expect(placeTour({ ...tall, left: 100 }, CARD, VP, "auto", { rtl: true })).toMatchObject({ left: 312, side: "start" });
	});
	it("keeps a card at the side inside the margin, top and bottom", () => {
		expect(placeTour({ top: 20, left: 0, width: 240, height: 40 }, CARD, VP, "end")).toEqual({ top: 12, left: 252, side: "end" });
		expect(placeTour({ top: 740, left: 0, width: 240, height: 40 }, CARD, VP, "end")).toEqual({ top: 628, left: 252, side: "end" });
	});
	it("centres when no side fits", () => {
		expect(placeTour({ top: 0, left: 0, width: 1200, height: 800 }, CARD, VP)).toEqual({ top: 320, left: 440, side: "center" });
	});
	it("docks away from the target on a narrow viewport", () => {
		const vp = { width: 375, height: 700 };
		const card = { width: 351, height: 180 };
		expect(placeTour({ top: 100, left: 20, width: 200, height: 40 }, card, vp)).toEqual({ top: 508, left: 12, side: "dock-bottom" });
		expect(placeTour({ top: 500, left: 20, width: 200, height: 40 }, card, vp)).toEqual({ top: 12, left: 12, side: "dock-top" });
	});
});

describe("holeRect", () => {
	it("grows the target by the pad", () => {
		expect(holeRect({ top: 100, left: 500, width: 200, height: 40 }, VP)).toEqual({ top: 94, left: 494, width: 212, height: 52 });
	});
	it("clips to the viewport", () => {
		expect(holeRect({ top: 0, left: 0, width: 1200, height: 40 }, VP)).toEqual({ top: 0, left: 0, width: 1200, height: 46 });
	});
	it("has no width or height for a target outside the viewport", () => {
		expect(holeRect({ top: 100, left: -300, width: 200, height: 40 }, VP)).toEqual({ top: 94, left: 0, width: 0, height: 52 });
		expect(holeRect({ top: 100, left: 1300, width: 200, height: 40 }, VP)).toEqual({ top: 94, left: 1200, width: 0, height: 52 });
		expect(holeRect({ top: 900, left: 500, width: 200, height: 40 }, VP)).toEqual({ top: 800, left: 494, width: 212, height: 0 });
	});
});
