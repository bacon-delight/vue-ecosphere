/**
 * Prerender entry: renders one route to HTML, and collects what DocPage, DemoBlock and PropsTable
 * report through the SSR context (title, summary, examples, API rows) for the markdown exports.
 * Built with `vite build --ssr` and driven by scripts/prerender.mjs.
 */
import { renderToString } from "vue/server-renderer";
import { createDocsApp } from "./app";
import { framework, toReact, type ApiRow, type Framework } from "./framework";
import { DOCS, GROUPS } from "./nav";
import type { DocsExport } from "./ssr";

export { DOCS, GROUPS, toReact };
export type { ApiRow };

export async function render(url: string, fw: Framework = "vue") {
	framework.value = fw;
	const { app, router } = createDocsApp(true);
	await router.push(url);
	await router.isReady();
	const ctx: { docs?: DocsExport } = {};
	const html = await renderToString(app, ctx);
	return { html, docs: ctx.docs, matched: router.currentRoute.value.matched.length > 0 };
}
