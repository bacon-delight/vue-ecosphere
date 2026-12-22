import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(process.cwd(), "src/lib/styles/ecosphere.css"), "utf8");
const rule = (selector: string) => css.match(new RegExp("(?:^|\\})\\s*" + selector.replace(/[.-]/g, "\\$&") + "\\{([^}]*)\\}", "m"))?.[1] ?? "";

describe("work area gutters", () => {
	it("gives every work-area container the right gutter the shell leaves out", () => {
		// .work pads only its left edge, so its children carry the right one.
		expect(rule(".work")).toContain("padding-left:var(--page-x)");
		expect(rule(".work__top")).toMatch(/padding:22px var\(--page-x\) 0 0/);
		expect(rule(".page")).toMatch(/padding:22px var\(--page-x\) 64px 0/);
	});
});

describe("topbar styles", () => {
	it("floats inset and island bars as glass without a drop shadow, and spaces free-form work", () => {
		expect(rule(".topbar--inset,.topbar--island")).toContain("position:sticky");
		const lifted = rule(".topbar--inset.is-lifted::before,.topbar--island.is-lifted::before");
		expect(lifted).toContain("backdrop-filter:blur(18px)");
		expect(lifted).toContain("box-shadow:inset 0 1px 0");
		expect(rule(".topbar--none")).toContain("display:none");
		// With no topbar the account menu sits at the bottom of the sidebar: nothing clips it, and it opens upward.
		expect(rule(".sidebar__user")).not.toContain("overflow:hidden");
		expect(rule(".sidebar__me .menu")).toMatch(/top:auto;bottom:calc\(100% \+ 8px\)/);
		expect(rule(".sidebar__me .menu.is-open")).toContain("transform:none");
		expect(css).toMatch(/\.work:not\(:has\(> :is\(\.work__top,\.split,\.listpane,\.page,\.mast\)\)\)\{padding-top:22px/);
	});
});

describe("task row title", () => {
	it("shrinks and wraps in a narrow column, so the actions stay clear of it", () => {
		// The title kept its one-line width (flex:0 0 auto) and ran under the row's buttons.
		const title = rule(".taskrow__t");
		expect(title).toContain("flex:0 1 auto");
		expect(title).toContain("min-width:0");
		expect(title).toContain("overflow-wrap:anywhere");
		// Its column can shrink, and the actions never do.
		expect(rule(".taskrow__b")).toContain("min-width:0");
		expect(rule(".taskrow__top")).toContain("min-width:0");
		expect(rule(".taskrow__act")).toContain("flex:0 0 auto");
	});
});

describe("select menu width", () => {
	it("grows to fit its options, never narrower than the field, never past 360px or the screen", () => {
		// A field-wide menu cut long labels short (a currency code squeezed by its name).
		const select = rule(".menu--select");
		expect(select).toContain("width:max-content");
		expect(select).toContain("min-width:max(100%,180px)");
		expect(select).toContain("max-width:min(360px,calc(100vw - 20px))");
	});
});

describe("segmented control width", () => {
	it("hugs its options in a flex column or a grid, instead of stretching into an empty track", () => {
		expect(rule(".seg")).toContain("width:fit-content");
		expect(rule(".seg")).toContain("max-width:100%");
	});
});

describe("thread note", () => {
	it("raises the avatar by the note's measured height, on top of its usual offset", () => {
		expect(css).toContain(".bubble .avatar{flex:0 0 auto;margin-bottom:22px}");
		expect(css).toContain(".bubble__b{display:flex;flex-direction:column;gap:5px;min-width:0}");
		expect(css).toContain(".bubble:has(.bubble__note) .avatar{margin-bottom:calc(22px + 5px + var(--note-h,0px))}");
	});
});

describe("thread pending bubble", () => {
	it("takes no room while its live region is empty, without leaving the accessibility tree", () => {
		expect(rule(".thread__live")).toBe("display:flex;flex-direction:column");
		// Out of the flex flow, so `.chat` adds no gap for it. `display:none` would silence the region.
		expect(css).toContain(".thread__live:empty{position:absolute}");
	});

	it("shows its avatar: the rule outranks the one hiding avatars inside a burst", () => {
		expect(css).toContain(".bubble:not(.bubble--last) .avatar{visibility:hidden}");
		expect(css).toContain(".bubble.bubble--pending .avatar{visibility:visible;margin-bottom:0}");
	});
});
