import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The docs serve Vue and React readers. Every demo that shows a Vue code sample (`:code`) must
 * also carry the React one (`:react`), or React readers see Vue code under a React switch.
 */
const PAGES = join(__dirname, "../src/docs/pages");

/** Opening `<DemoBlock …>` tags of a file, read quote-aware so `>` inside attributes is skipped. */
function demoTags(src: string): string[] {
	const tags: string[] = [];
	let from = 0;
	for (;;) {
		const start = src.indexOf("<DemoBlock", from);
		if (start === -1) return tags;
		let quote = false;
		let i = start;
		for (; i < src.length; i++) {
			const c = src[i];
			if (c === '"') quote = !quote;
			else if (c === ">" && !quote) break;
		}
		tags.push(src.slice(start, i + 1));
		from = i + 1;
	}
}

const files = readdirSync(PAGES).flatMap((group) =>
	readdirSync(join(PAGES, group))
		.filter((f) => f.endsWith(".vue"))
		.map((f) => `${group}/${f}`),
);

describe("docs pages", () => {
	it.each(files)("%s gives every code sample a React version", (file) => {
		const src = readFileSync(join(PAGES, file), "utf8");
		const missing = demoTags(src)
			.filter((t) => /\s:code=/.test(t) && !/\s:react=/.test(t))
			.map((t) => t.match(/\stitle="([^"]*)"/)?.[1] ?? t.slice(0, 60));
		expect(missing, `demos without :react in ${file}`).toEqual([]);
	});
});
