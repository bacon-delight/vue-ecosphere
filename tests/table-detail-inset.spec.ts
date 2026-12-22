import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(process.cwd(), "src/lib/styles/ecosphere.css"), "utf8");
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const rule = (selector: string) => css.match(new RegExp("(?:^|\\})\\s*" + escape(selector) + "\\{([^}]*)\\}", "m"))?.[1] ?? "";

describe("table detail row", () => {
	it("spans the row: its content keeps the ordinary cell inset on both sides", () => {
		expect(rule(".table :is(td,tbody th)")).toContain("padding:12px 14px");
		const detail = rule(".table tbody tr.table__detail>td");
		expect(detail).toContain("padding-top:var(--sp-12)");
		expect(detail).not.toMatch(/padding-(left|right)/);
		expect(css).not.toMatch(/table__detail--sel>td\{[^}]*padding/);
	});
});
