#!/usr/bin/env node
/**
 * Write src/lib/styles/theme-dark.css from the `dark` values in src/lib/tokens.json.
 * Run after changing a dark value: `node scripts/theme-dark.mjs`. A test checks the two agree.
 *
 *   <html data-theme="dark">   always dark
 *   <html data-theme="auto">   follows the system setting (prefers-color-scheme)
 *   no data-theme / "default"  light, as before
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export function darkCss(tokens) {
	const rows = [...tokens.color.tokens, ...tokens.shadow.tokens, ...tokens.other.tokens]
		.filter((t) => t.dark)
		.map((t) => `  --${t.name}: ${t.dark};`);
	const body = `${rows.join("\n")}\n  color-scheme: dark;`;
	return [
		"/* Ecosphere Design System: dark theme. Generated from tokens.json by scripts/theme-dark.mjs. */",
		`[data-theme="dark"] {\n${body}\n}`,
		`@media (prefers-color-scheme: dark) {\n  [data-theme="auto"] {\n${body.replace(/^/gm, "  ")}\n  }\n}`,
		"",
	].join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, "src/lib/tokens.json"), "utf8"));
	fs.writeFileSync(path.join(ROOT, "src/lib/styles/theme-dark.css"), darkCss(tokens));
	console.log("Wrote src/lib/styles/theme-dark.css");
}
