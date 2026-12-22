import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(process.cwd(), "src/lib/styles/ecosphere.css"), "utf8");
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const rule = (selector: string) => css.match(new RegExp("(?:^|\\})\\s*" + escape(selector) + "\\{([^}]*)\\}", "m"))?.[1] ?? "";

describe("table detail row", () => {
	it("insets what it holds by the same amount on both sides", () => {
		const plain = rule(".table tbody tr.table__detail>td");
		expect(plain).toContain("padding-left:calc(14px + var(--dtable-exp-w,44px))");
		expect(plain).toContain("padding-right:calc(14px + var(--dtable-exp-w,44px))");
		const sel = rule(".table tbody tr.table__detail--sel>td");
		expect(sel).toContain("padding-left:calc(14px + var(--dtable-sel-w,44px) + var(--dtable-exp-w,44px))");
		expect(sel).toContain("padding-right:calc(14px + var(--dtable-sel-w,44px) + var(--dtable-exp-w,44px))");
	});
});
