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
});
