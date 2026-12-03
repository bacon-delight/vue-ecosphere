/**
 * What docs pages report while being prerendered, for the markdown exports (llms.txt, /docs/*.md).
 * In the browser these calls do nothing.
 */
import { useSSRContext } from "vue";
import type { ApiRow } from "./framework";

export type DocsBlock =
	| { kind: "demo"; title: string; description?: string; code?: string; react?: string }
	| { kind: "api"; title: string; rows: ApiRow[] };

export interface DocsExport {
	title: string;
	summary?: string;
	components?: string[];
	blocks: DocsBlock[];
}

function exportFor(): DocsExport | undefined {
	if (!import.meta.env.SSR) return undefined;
	const ctx = useSSRContext<{ docs?: DocsExport }>();
	if (!ctx) return undefined;
	ctx.docs ??= { title: "", blocks: [] };
	return ctx.docs;
}

export function reportPage(page: Omit<DocsExport, "blocks">) {
	const d = exportFor();
	if (d) Object.assign(d, page);
}

export function reportBlock(block: DocsBlock) {
	exportFor()?.blocks.push(block);
}
