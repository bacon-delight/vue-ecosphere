import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * A box that hides overflow (for the "…") cuts letters at its padding edge. With a line height near
 * 1 the line is shorter than the letters: g, y and p lose their tails, Å and É their tops. Such a
 * rule must make room above and below the line, and give it back so that nothing moves.
 */
const css = ["ecosphere.css", "extras.css", "theme-dark.css"]
	.map((file) => readFileSync(resolve(process.cwd(), "src/lib/styles", file), "utf8"))
	.join("\n")
	.replace(/\/\*[\s\S]*?\*\//g, "");
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
	selector: selector!.trim().replace(/\s+/g, " "),
	body: body!.replace(/\s+/g, " "),
}));
const rule = (selector: string) => rules.find((r) => r.selector === selector && /overflow/.test(r.body))?.body ?? "";

/** The line height a rule sets itself, as a factor; undefined when it is inherited or a token. */
const lineHeight = (body: string) => {
	const found = body.match(/line-height:([\d.]+)(?:;|$)/) ?? body.match(/font:[^;]*?px\/([\d.]+) /);
	return found ? Number(found[1]) : undefined;
};
const clips = (body: string) => /overflow:hidden/.test(body) && /white-space:nowrap/.test(body) && !/clip:rect/.test(body);
const hasRoom = (body: string) =>
	/overflow:clip visible/.test(body) ||
	/padding-(?:block|top):\.\d+em/.test(body) ||
	// A box with a fixed height well above its text, such as a 28px button.
	Number(body.match(/(?:^|[; ])height:(\d+)px/)?.[1] ?? 0) >= 24;

describe("text in a box that hides overflow", () => {
	it("has room for whole letters wherever the line height is near 1", () => {
		const tight = rules.filter((r) => clips(r.body) && (lineHeight(r.body) ?? 2) < 1.3);
		expect(tight.map((r) => r.selector)).toContain(".mast__school");
		expect(tight.filter((r) => !hasRoom(r.body)).map((r) => r.selector)).toEqual([]);
	});

	it("keeps the value of a select whole: its line height of 1 comes from the button", () => {
		expect(rules.find((r) => r.selector === ".selbtn")?.body).toContain("font:400 14px/1 ");
		const value = rule(".selbtn__v");
		expect(value).toContain("text-overflow:ellipsis");
		expect(value).toMatch(/padding-block:\.4em/);
	});

	it("takes the room back, so the box and the baseline stay where they were", () => {
		expect(rule(".selbtn__v")).toMatch(/margin-block:-\.4em/);
		expect(rule(".mast__school")).toMatch(/padding-block:\.3em;margin-block:-\.3em/);
		expect(rule(".heatmap__col")).toMatch(/padding-top:\.2em;margin-top:-\.2em/);
	});

	it("hides the masthead's eyebrow again when it collapses to no height", () => {
		expect(rule(".mast__eyebrow")).toContain("overflow:hidden;overflow:clip visible");
		expect(css).toMatch(/@keyframes mast-fade\{to\{[^}]*height:0;overflow:hidden\}\}/);
	});
});
