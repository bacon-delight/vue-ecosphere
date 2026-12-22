#!/usr/bin/env node
/**
 * Prerender ecosphere.dev after `vite build` (client, dist-docs/) and `vite build --ssr` (dist-ssr/).
 *
 * For every route it writes static HTML with its own title, description, canonical URL, Open Graph
 * tags and JSON-LD, so search engines and AI crawlers read real content without running JavaScript.
 * The browser app then mounts over it. It also writes what crawlers and agents look for:
 *
 *   dist-docs/index.html, dist-docs/docs/<group>/<page>.html   (served without .html: cleanUrls)
 *   dist-docs/docs/<group>/<page>.md                           each page as markdown, Vue and React
 *   dist-docs/404.html                                         a real 404 for unknown URLs
 *   dist-docs/sitemap.xml, robots.txt, llms.txt, llms-full.txt
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { JSDOM } from "jsdom";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "dist-docs");
const SSR = path.join(ROOT, "dist-ssr");
const SITE = "https://ecosphere.dev";
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
const VERSION = pkg.version;
const MINOR = VERSION.split(".").slice(0, 2).join(".");

const SITE_NAME = "Ecosphere Design System";
const HOME_TITLE = "Ecosphere: Vue 3 and React component library and design system";
const HOME_DESCRIPTION =
	"Ecosphere is an open-source design system and UI component library for Vue 3 and React: accessible components for data-heavy apps (tables, charts, forms, overlays), design tokens, and a skill and MCP server that teach AI coding agents to use it.";
const LINKS = {
	skill: "https://github.com/bacon-delight/ecosphere-skill",
	mcp: "https://github.com/bacon-delight/ecosphere-mcp",
	mcpUrl: "https://mcp.ecosphere.dev/mcp",
	vue: "https://github.com/bacon-delight/vue-ecosphere",
	react: "https://github.com/bacon-delight/react-ecosphere",
};

const entry = fs.readdirSync(SSR).find((f) => /^entry-server\.(m?js)$/.test(f));
if (!entry) throw new Error(`No entry-server build in ${SSR}`);
const { render, DOCS, GROUPS, toReact } = await import(pathToFileURL(path.join(SSR, entry)).href);

const template = fs.readFileSync(path.join(OUT, "index.html"), "utf8");
if (!template.includes('<div id="app"></div>')) throw new Error("dist-docs/index.html has no empty #app to fill");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const clip = (s, n = 158) => {
	const t = s.replace(/\s+/g, " ").trim();
	if (t.length <= n) return t;
	const cut = t.slice(0, n - 1);
	return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
};
const groupLabel = (id) => GROUPS.find((g) => g.id === id)?.label ?? id;
const isComponentGroup = (id) => !["guide", "foundations", "compare"].includes(id);

/** Write an HTML page from the client build's index.html with this page's head and content. */
function page({ file, title, description, canonical, html, jsonLd = [], markdown, noindex = false }) {
	const head = [
		`<title>${esc(title)}</title>`,
		`<meta name="description" content="${esc(description)}" />`,
		noindex ? `<meta name="robots" content="noindex" />` : `<link rel="canonical" href="${canonical}" />`,
		markdown ? `<link rel="alternate" type="text/markdown" href="${markdown}" title="This page as markdown" />` : "",
		`<meta property="og:site_name" content="${SITE_NAME}" />`,
		`<meta property="og:type" content="website" />`,
		`<meta property="og:title" content="${esc(title)}" />`,
		`<meta property="og:description" content="${esc(description)}" />`,
		canonical ? `<meta property="og:url" content="${canonical}" />` : "",
		`<meta property="og:image" content="${SITE}/logo.png" />`,
		`<meta name="twitter:card" content="summary" />`,
		...jsonLd.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`),
	]
		.filter(Boolean)
		.join("\n\t\t");
	const out = template
		.replace(/<title>[\s\S]*?<\/title>/, "")
		.replace(/\s*<meta name="description"[^>]*>/, "")
		.replace("</head>", `\t${head}\n\t</head>`)
		.replace('<div id="app"></div>', () => `<div id="app">${html}</div>`);
	fs.mkdirSync(path.dirname(file), { recursive: true });
	fs.writeFileSync(file, out);
}

// ---------- HTML → markdown (for /docs/*.md and llms-full.txt) ----------

const cell = (s) => s.replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
const mdTable = (head, rows) =>
	[`| ${head.map(cell).join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...rows.map((r) => `| ${r.map(cell).join(" | ")} |`)].join("\n");
const apiTable = (rows) =>
	mdTable(["Name", "Type", "Default", "Description"], rows.map((r) => [`\`${r.name}\``, `\`${r.type}\``, r.default ?? "—", r.description]));
const fence = (lang, code) => `\`\`\`${lang}\n${code.trim()}\n\`\`\``;
const SKIP_TAGS = new Set(["BUTTON", "SCRIPT", "STYLE", "SVG", "NAV", "FORM", "INPUT", "SELECT", "TEXTAREA", "TEMPLATE"]);
const skipped = (el) =>
	el.getAttribute("aria-hidden") === "true" || el.hasAttribute("hidden") || SKIP_TAGS.has(el.tagName.toUpperCase());

function inline(node) {
	let s = "";
	for (const n of node.childNodes) {
		if (n.nodeType === 3) s += n.textContent;
		else if (n.nodeType === 1 && !skipped(n)) {
			const el = n;
			if (el.tagName === "CODE") s += `\`${el.textContent}\``;
			else if (el.tagName === "A") {
				const href = el.getAttribute("href") ?? "";
				const text = inline(el).trim();
				s += href && text ? `[${text}](${href.startsWith("/") ? SITE + href : href})` : text;
			} else if (el.tagName === "STRONG" || el.tagName === "B") s += `**${inline(el).trim()}**`;
			else if (el.tagName === "BR") s += "\n";
			else s += inline(el);
		}
	}
	return s.replace(/[ \t]+/g, " ");
}

function blocks(node, demos, out) {
	for (const n of node.childNodes) {
		if (n.nodeType !== 1 || skipped(n)) continue;
		const el = n;
		const tag = el.tagName;
		if (["demo__stage", "demo__bar", "eyebrow"].some((c) => el.classList.contains(c))) continue;
		if (/^H[1-4]$/.test(tag)) {
			const text = inline(el).trim();
			if (text) out.push(`${"#".repeat(Number(tag[1]))} ${text}`);
		} else if (tag === "P") {
			const text = inline(el).trim();
			if (text) out.push(text);
		} else if (tag === "PRE") {
			out.push(fence("", el.textContent ?? ""));
		} else if (tag === "UL" || tag === "OL") {
			const items = [...el.children]
				.filter((c) => c.tagName === "LI")
				.map((li, i) => `${tag === "OL" ? `${i + 1}.` : "-"} ${inline(li).trim()}`);
			if (items.length) out.push(items.join("\n"));
		} else if (tag === "TABLE") {
			if (el.classList.contains("props-table")) continue; // written from the reported API rows
			const head = [...el.querySelectorAll("thead th")].map((th) => inline(th).trim());
			const rows = [...el.querySelectorAll("tbody tr")].map((tr) => [...tr.children].map((td) => inline(td).trim()));
			if (rows.length) out.push(mdTable(head.length ? head : rows[0].map(() => ""), rows));
		} else if (tag === "SECTION" && el.classList.contains("demo")) {
			const title = inline(el.querySelector(".demo__t") ?? el).trim();
			blocks(el, demos, out);
			const block = demos.take(title);
			if (block?.kind === "demo") {
				if (block.code) out.push(`Vue (vue-ecosphere):\n\n${fence("vue", block.code)}`);
				if (block.react) out.push(`React (react-ecosphere):\n\n${fence("tsx", block.react)}`);
			} else if (block?.kind === "api") {
				out.push(`Vue (vue-ecosphere):\n\n${apiTable(block.rows)}`);
				const react = block.rows.map(toReact).filter(Boolean);
				if (react.length) out.push(`React (react-ecosphere):\n\n${apiTable(react)}`);
			}
		} else {
			blocks(el, demos, out);
		}
	}
}

/** Reported blocks, taken by title in order (two demos may share a title). */
function demoQueue(list) {
	const rest = [...list];
	return {
		take(title) {
			const i = rest.findIndex((b) => b.title === title);
			return i === -1 ? undefined : rest.splice(i, 1)[0];
		},
	};
}

function toMarkdown(html, docs, d) {
	const article = new JSDOM(`<body>${html}</body>`).window.document.querySelector("article");
	if (!article) throw new Error(`${d.path}: no <article> rendered`);
	const out = [];
	blocks(article, demoQueue(docs.blocks), out);
	const note = `Source: ${SITE}${d.path} (Ecosphere ${MINOR}). Install \`vue-ecosphere\` for Vue 3 or \`react-ecosphere\` for React 18.2+/19: same props, markup and stylesheet. New components reach React after their Vue release.`;
	const [h1, ...rest] = out;
	return `${[h1, note, ...rest].join("\n\n").replace(/\n{3,}/g, "\n\n")}\n`;
}

// ---------- pages ----------

const today = new Date().toISOString().slice(0, 10);
const organization = { "@type": "Organization", name: "Ecosphere", url: SITE, logo: `${SITE}/logo.png` };
const sitemap = [{ loc: `${SITE}/`, priority: "1.0" }];
const llmsSections = new Map(GROUPS.map((g) => [g.id, []]));
const fullParts = [];
const searchIndex = [];

{
	const { html } = await render("/");
	page({
		file: path.join(OUT, "index.html"),
		title: HOME_TITLE,
		description: HOME_DESCRIPTION,
		canonical: `${SITE}/`,
		html,
		jsonLd: [
			{ "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: `${SITE}/`, description: HOME_DESCRIPTION, publisher: organization },
			...[
				["vue-ecosphere", "Vue 3", "Vue", LINKS.vue],
				["react-ecosphere", "React", "React", LINKS.react],
			].map(([name, fw, lang, repo]) => ({
				"@context": "https://schema.org",
				"@type": "SoftwareSourceCode",
				name,
				description: `The Ecosphere design system's UI component library for ${fw}.`,
				codeRepository: repo,
				programmingLanguage: ["TypeScript", lang],
				runtimePlatform: fw,
				license: "https://opensource.org/licenses/MIT",
				url: `${SITE}/`,
				version: VERSION,
				keywords: "design system, UI component library, components, design tokens, accessibility",
				author: organization,
			})),
			{
				"@context": "https://schema.org",
				"@type": "SoftwareApplication",
				name: "Ecosphere skill for AI coding agents",
				applicationCategory: "DeveloperApplication",
				operatingSystem: "Any",
				description:
					"A skill for Claude Code, Codex, Gemini CLI and other agents: picks Ecosphere components, writes their real props in Vue or React, and keeps to the design tokens.",
				url: `${SITE}/docs/guide/ai-agents`,
				downloadUrl: LINKS.skill,
				offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
				author: organization,
			},
			{
				"@context": "https://schema.org",
				"@type": "SoftwareApplication",
				name: "Ecosphere MCP server",
				applicationCategory: "DeveloperApplication",
				operatingSystem: "Any",
				description:
					"A read-only Model Context Protocol server with the Ecosphere component APIs for Vue and React, design tokens, design rules, setup and Ant Design migration. Hosted at https://mcp.ecosphere.dev/mcp, or run locally with npx -y ecosphere-mcp.",
				url: `${SITE}/docs/guide/ai-agents`,
				downloadUrl: LINKS.mcp,
				sameAs: [
					LINKS.mcp,
					"https://www.npmjs.com/package/ecosphere-mcp",
					"https://glama.ai/mcp/servers/bacon-delight/ecosphere-mcp",
					"https://mcpservers.org/servers/bacon-delight/ecosphere-mcp",
					"https://mcptry.com/servers/io.github.bacon-delight/ecosphere",
				],
				offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
				author: organization,
			},
		],
	});
}

for (const d of DOCS) {
	const { html, docs } = await render(d.path);
	if (!docs?.title) throw new Error(`${d.path}: DocPage reported no title`);
	const summary = docs.summary ?? "";
	const component = isComponentGroup(d.group);
	const title = component ? `${docs.title}: Vue 3 and React component · Ecosphere` : `${docs.title} · ${SITE_NAME}`;
	const forWhat = docs.components?.length ? `${docs.components.join(", ")} for Vue 3 and React` : "For Vue 3 and React";
	const description = clip(component ? `${summary} ${forWhat}, with examples and the full API.` : summary || HOME_DESCRIPTION);
	const url = `${SITE}${d.path}`;
	const md = `${d.path}.md`;
	page({
		file: path.join(OUT, `${d.path}.html`),
		title,
		description,
		canonical: url,
		html,
		markdown: md,
		jsonLd: [
			{
				"@context": "https://schema.org",
				"@type": "TechArticle",
				headline: docs.title,
				description,
				url,
				inLanguage: "en",
				isPartOf: { "@type": "WebSite", name: SITE_NAME, url: `${SITE}/` },
				about: ["vue-ecosphere", "react-ecosphere"].map((name) => ({ "@type": "SoftwareSourceCode", name })),
				publisher: organization,
				dateModified: today,
			},
			{
				"@context": "https://schema.org",
				"@type": "BreadcrumbList",
				itemListElement: [
					{ "@type": "ListItem", position: 1, name: "Ecosphere", item: `${SITE}/` },
					{ "@type": "ListItem", position: 2, name: groupLabel(d.group), item: `${SITE}${DOCS.find((x) => x.group === d.group).path}` },
					{ "@type": "ListItem", position: 3, name: docs.title, item: url },
				],
			},
		],
	});
	const markdown = toMarkdown(html, docs, d);
	fs.writeFileSync(path.join(OUT, md), markdown);
	fullParts.push(markdown);
	searchIndex.push({
		title: docs.title,
		path: d.path,
		group: d.group,
		summary,
		components: docs.components ?? [],
		headings: [...markdown.matchAll(/^#{2,3} (.+)$/gm)].map((m) => m[1]).filter((h) => h !== "API"),
		props: [...new Set(docs.blocks.filter((b) => b.kind === "api").flatMap((b) => b.rows.map((r) => r.name)))],
	});
	sitemap.push({ loc: url, priority: d.group === "guide" ? "0.9" : "0.8" });
	llmsSections.get(d.group).push(`- [${docs.title}](${SITE}${md}): ${clip(summary || docs.title, 200)}`);
}

{
	const { html } = await render("/this-page-does-not-exist");
	page({ file: path.join(OUT, "404.html"), title: `Page not found · ${SITE_NAME}`, description: HOME_DESCRIPTION, html, noindex: true });
}

// ---------- crawler and agent files ----------

fs.writeFileSync(
	path.join(OUT, "sitemap.xml"),
	`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap
		.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.priority}</priority></url>`)
		.join("\n")}\n</urlset>\n`,
);

const AI_CRAWLERS = [
	"GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot",
	"Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot", "meta-externalagent", "DuckAssistBot", "MistralAI-User",
];
fs.writeFileSync(
	path.join(OUT, "robots.txt"),
	[
		"# Ecosphere's docs are open to every crawler, AI crawlers and agents included.",
		"# For agents: /llms.txt indexes every page as markdown; /llms-full.txt is all of it in one file.",
		"User-agent: *",
		"Allow: /",
		"",
		...AI_CRAWLERS.flatMap((ua) => [`User-agent: ${ua}`, "Allow: /", ""]),
		`Sitemap: ${SITE}/sitemap.xml`,
		"",
	].join("\n"),
);

const intro = [
	`# ${SITE_NAME}`,
	"",
	`> Ecosphere is an open-source (MIT) design system and UI component library for Vue 3 (\`vue-ecosphere\`) and React 18.2+/19 (\`react-ecosphere\`), version ${VERSION}. The two packages share component names, props, markup and one stylesheet of design tokens. It is built for data-heavy applications: tables, tree tables, charts, forms, overlays and an app shell, with accessibility built in.`,
	"",
	"Each link below is a docs page as markdown, with Vue and React examples and each component's API. Notes for agents:",
	"",
	'- Install: `npm install vue-ecosphere`, then `app.use(Ecosphere)` and `import "vue-ecosphere/styles.css"`; or `npm install react-ecosphere`, then `import "react-ecosphere/styles.css"`.',
	"- Components are named `Eco*` (EcoButton, EcoDataTable, EcoDialog…). Use the tokens (CSS custom properties) for colour, type and spacing; don't hard-code them.",
	`- The Ecosphere skill gives coding agents the API of the current release: ${LINKS.skill} (Claude Code: \`/plugin marketplace add bacon-delight/ecosphere-skill\`; Codex, Gemini CLI and the skills CLI: ${SITE}/docs/guide/ai-agents).`,
	`- The Ecosphere MCP server has the same references as tools (search_components, get_component, get_tokens, get_design_rules…): ${LINKS.mcpUrl} (Streamable HTTP, no auth) or \`npx -y ecosphere-mcp\` (stdio). It is in the official MCP Registry as \`io.github.bacon-delight/ecosphere\`. Source: ${LINKS.mcp}`,
	`- Source: ${LINKS.vue} and ${LINKS.react}. Everything in one file: ${SITE}/llms-full.txt`,
].join("\n");

fs.writeFileSync(
	path.join(OUT, "llms.txt"),
	[
		intro,
		...GROUPS.filter((g) => llmsSections.get(g.id).length).map((g) => `\n## ${g.label}\n\n${llmsSections.get(g.id).join("\n")}`),
		`\n## Optional\n\n- [Everything in one file](${SITE}/llms-full.txt): every page above, concatenated\n- [Changelog](${LINKS.vue}/blob/main/CHANGELOG.md): what changed in each release\n`,
	].join("\n"),
);
fs.writeFileSync(path.join(OUT, "search-index.json"), JSON.stringify(searchIndex));
fs.writeFileSync(path.join(OUT, "llms-full.txt"), `${intro}\n\n---\n\n${fullParts.join("\n---\n\n")}`);

console.log(
	`Prerendered ${DOCS.length + 2} pages and ${DOCS.length} markdown pages; wrote sitemap.xml (${sitemap.length} URLs), robots.txt, llms.txt, llms-full.txt.`,
);
