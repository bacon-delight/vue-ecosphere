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
