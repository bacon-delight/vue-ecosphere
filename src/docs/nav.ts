import type { Component } from "vue";

/**
 * Docs pages are discovered from the file tree:
 *   src/docs/pages/<group>/<PascalName>.vue  →  /docs/<group>/<kebab-name>
 * Add a page by adding a file; nothing else to register.
 */
export const GROUPS: { id: string; label: string; icon: string }[] = [
	{ id: "guide", label: "Get started", icon: "rocket-2-line" },
	{ id: "foundations", label: "Foundations", icon: "palette-line" },
	{ id: "actions", label: "Actions", icon: "cursor-line" },
	{ id: "navigation", label: "Navigation", icon: "compass-3-line" },
	{ id: "layout", label: "Layout", icon: "layout-grid-line" },
	{ id: "data", label: "Data display", icon: "list-check-2" },
	{ id: "charts", label: "Charts", icon: "bar-chart-2-line" },
	{ id: "forms", label: "Forms", icon: "input-field" },
	{ id: "feedback", label: "Feedback & overlays", icon: "chat-1-line" },
	{ id: "compare", label: "Compare", icon: "scales-3-line" },
];

/** Pages that should lead their group, by file name. */
const FIRST: Record<string, string[]> = {
	guide: ["GettingStarted", "React", "Migration", "AiAgents"],
	foundations: ["Colors", "Typography", "Spacing", "Icons"],
};

export interface DocEntry {
	group: string;
	name: string;
	title: string;
	path: string;
	load: () => Promise<Component>;
}

const modules = import.meta.glob<{ default: Component }>("./pages/*/*.vue");

const kebab = (s: string) =>
	s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const words = (s: string) => {
	const w = s.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase();
	return w.charAt(0).toUpperCase() + w.slice(1);
};
const TITLE_OVERRIDES: Record<string, string> = {
	GettingStarted: "Getting started",
	AiAgents: "AI agents",
	React: "Using React",
	OtpField: "OTP field",
	KeyValue: "Key–value",
	AntDesign: "Ant Design alternative",
	Mui: "MUI alternative",
};

export const DOCS: DocEntry[] = Object.entries(modules)
	.map(([file, load]) => {
		const [, group, base] =
			file.match(/^\.\/pages\/([^/]+)\/([^/]+)\.vue$/) ?? [];
		return {
			group,
			name: base,
			title: TITLE_OVERRIDES[base] ?? words(base),
			path: `/docs/${group}/${kebab(base)}`,
			load: () => load().then((m) => m.default),
		};
	})
	.filter((d) => GROUPS.some((g) => g.id === d.group))
	.sort((a, b) => {
		const ga = GROUPS.findIndex((g) => g.id === a.group);
		const gb = GROUPS.findIndex((g) => g.id === b.group);
		if (ga !== gb) return ga - gb;
		const first = FIRST[a.group] ?? [];
		const ia = first.indexOf(a.name);
		const ib = first.indexOf(b.name);
		if (ia !== -1 || ib !== -1)
			return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
		return a.title.localeCompare(b.title);
	});
