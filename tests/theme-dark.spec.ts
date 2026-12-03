import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error — plain ESM script without types
import { darkCss } from "../scripts/theme-dark.mjs";
import tokens from "../src/lib/tokens.json";

describe("dark theme", () => {
	it("theme-dark.css is generated from tokens.json (run `node scripts/theme-dark.mjs`)", () => {
		expect(readFileSync("src/lib/styles/theme-dark.css", "utf8")).toBe(darkCss(tokens));
	});

	it("gives every colour token a dark value", () => {
		const missing = tokens.color.tokens.filter((t: { dark?: string }) => !t.dark).map((t) => t.name);
		expect(missing).toEqual([]);
	});

	it("declares every token theme-dark.css overrides in the light tokens too", () => {
		const light = readFileSync("src/lib/styles/tokens.css", "utf8");
		const names = [...readFileSync("src/lib/styles/theme-dark.css", "utf8").matchAll(/--([\w-]+):/g)].map((m) => m[1]);
		expect(names.filter((n) => !light.includes(`--${n}:`))).toEqual([]);
	});
});
