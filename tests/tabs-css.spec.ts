import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(process.cwd(), "src/lib/styles/ecosphere.css"), "utf8");
const rule = (selector: string) =>
	css.match(new RegExp("(?:^|\\})\\s*" + selector.replace(/[.:-]/g, "\\$&") + "\\{([^}]*)\\}", "m"))?.[1]?.replace(/\s+/g, " ") ?? "";

describe("tab row overflow", () => {
	it("scrolls a row that is wider than its container instead of widening the page", () => {
		const tabs = rule(".tabs");
		expect(tabs).toContain("overflow-x:auto");
		expect(tabs).toContain("min-width:0");
		// The underline overlap must not rely on a border the scroll box would clip.
		expect(tabs).not.toContain("border-bottom");
		expect(tabs).toContain("box-shadow:inset 0 -1px 0 var(--border)");
	});

	it("keeps each tab whole: no negative margin to clip, no wrapped label", () => {
		const tab = rule(".tab");
		expect(tab).not.toMatch(/margin-bottom:-/);
		expect(tab).toContain("white-space:nowrap");
	});

	it("draws the focus ring inside the tab so the scrolling row does not clip it", () => {
		expect(rule(".tab:focus-visible")).toMatch(/outline-offset:-\d/);
	});

	it("leaves header tabs on the header's own baseline", () => {
		expect(rule(".hdr .tabs")).toContain("box-shadow:none");
	});

	it("puts the same space under page tabs whether or not they render the panel", () => {
		// The gap belongs to the tab row, so content placed after it (a table filtered by
		// the tabs) is spaced like a panel is; the panel then adds nothing of its own.
		expect(rule(".tabs--page")).toContain("margin-bottom:var(--sp-24)");
		expect(rule(".tabs--page~.tabpanel")).toContain("padding-top:0");
		expect(rule(".tabpanel")).toContain("padding-top:var(--sp-16)");
	});
});
