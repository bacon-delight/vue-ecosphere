/**
 * The framework the docs are shown for: Vue (vue-ecosphere) or React (react-ecosphere).
 * Live demos are rendered with vue-ecosphere either way: both packages render the same markup
 * with the same stylesheet. The choice switches code samples, API tables and import lines.
 * Persisted in localStorage; `?framework=react` in the URL picks it too.
 */
import { ref, watch } from "vue";

export type Framework = "vue" | "react";

export const FRAMEWORKS = [
	{ value: "vue" as const, label: "Vue", pkg: "vue-ecosphere", repo: "https://github.com/bacon-delight/vue-ecosphere" },
	{ value: "react" as const, label: "React", pkg: "react-ecosphere", repo: "https://github.com/bacon-delight/react-ecosphere" },
];

const KEY = "ecosphere-framework";

function initial(): Framework {
	if (typeof window === "undefined") return "vue";
	try {
		const q = new URLSearchParams(window.location.search).get("framework");
		if (q === "vue" || q === "react") return q;
		return window.localStorage.getItem(KEY) === "react" ? "react" : "vue";
	} catch {
		return "vue";
	}
}

export const framework = ref<Framework>(initial());

watch(framework, (v) => {
	try {
		window.localStorage.setItem(KEY, v);
	} catch {
		/* storage blocked: the choice lasts for this visit */
	}
});

export const pkgName = (f: Framework) => (f === "react" ? "react-ecosphere" : "vue-ecosphere");

/* API rows are written in Vue's terms (v-model, @event, #slot); React's follow mechanically. */
const pascal = (s: string) => s.replace(/(^|[-:])(\w)/g, (_m, _sep, c: string) => c.toUpperCase());
const camel = (s: string) => s.replace(/-(\w)/g, (_m, c: string) => c.toUpperCase());

export interface ApiRow {
	name: string;
	type: string;
	default?: string;
	description: string;
	/** React's row when the mechanical translation is wrong, or `false` when it has no React form. */
	react?: Partial<Omit<ApiRow, "react">> | false;
}

function reactName(token: string, scoped: boolean): string {
	if (token === "v-model") return "value / onChange";
	if (token.startsWith("v-model:")) {
		const n = camel(token.slice(8));
		return `${n} / on${pascal(n)}Change`;
	}
	if (token.startsWith("@")) return `on${pascal(token.slice(1))}`;
	if (token === "#default" || token === "default") return "children";
	if (token.startsWith("#")) {
		const family = token.match(/^#([\w-]+?)-<\w+>$/);
		if (family) return `render${pascal(family[1])}`;
		return scoped ? `render${pascal(token.slice(1))}` : camel(token.slice(1));
	}
	return token;
}

/** The React row for a Vue API row (or null when it doesn't apply). */
export function toReact(row: ApiRow): ApiRow | null {
	if (row.react === false) return null;
	// Slot rows are named `#name` (or plain `default`); a type of "—", "slot" or nothing means no scope.
	const slot = /^#/.test(row.name.trim()) || row.type.trim() === "slot";
	const scoped = slot && !["—", "slot", ""].includes(row.type.trim());
	const name = row.name
		.split(" / ")
		.map((t) => reactName(t.trim(), scoped))
		.join(" / ");
	let type = row.type;
	if (slot && !scoped) type = "ReactNode";
	else if (slot) {
		const tokens = row.name.split(" / ");
		type = row.type
			.split(" / ")
			.map((t, i) => {
				const fn = `(scope: ${t.trim()}) => ReactNode`;
				return /<\w+>/.test(tokens[i] ?? "") ? `Record<string, ${fn}>` : fn;
			})
			.join(" / ");
	}
	return { name, type, default: row.default, description: row.description, ...(row.react ?? {}) };
}
