import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// Overlay layers are set in the stylesheet, so read the z-index each rule declares.
const css = readFileSync(resolve(process.cwd(), "src/lib/styles/ecosphere.css"), "utf8");
function z(selector: string): number {
	const esc = selector.replace(/[.-]/g, "\\$&");
	const m = css.match(new RegExp("(?:^|\\})\\s*" + esc + "\\{[^}]*?z-index:(-?\\d+)", "m"));
	if (!m) throw new Error(`no z-index rule for ${selector}`);
	return Number(m[1]);
}

describe("overlay stacking", () => {
	it("puts a dialog and its scrim above an open drawer, and toasts above both", () => {
		// A confirm opened from a drawer must cover the drawer, not sit beside it.
		expect(z(".dlgscrim")).toBeGreaterThan(z(".drawer"));
		expect(z(".dlg")).toBeGreaterThan(z(".dlgscrim"));
		expect(z(".toasts")).toBeGreaterThan(z(".dlg"));
	});

	it("puts a tour above dialogs and below toasts, with its card over the scrim and cut-out", () => {
		for (const dim of [".tour__scrim", ".tour__hole"]) {
			expect(z(dim)).toBeGreaterThan(z(".dlg"));
			expect(z(".tour")).toBeGreaterThan(z(dim));
		}
		expect(z(".toasts")).toBeGreaterThan(z(".tour"));
	});

	it("puts a tour below a modal the app opens over it, and above the page", () => {
		for (const dim of [".tour__scrim.is-under,.tour__hole.is-under"]) {
			for (const modal of [".cscrim", ".dscrim", ".scrim--drawer", ".dlgscrim"]) expect(z(".tour.is-under")).toBeLessThan(z(modal));
			expect(z(".tour.is-under")).toBeGreaterThan(z(dim));
			expect(z(dim)).toBeGreaterThan(z(".sidebar"));
		}
	});
});
