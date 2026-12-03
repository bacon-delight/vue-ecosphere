<script setup lang="ts">
/**
 * Docs search: a finder-styled button that opens a dialog with a search field and a list of
 * matching pages, components, sections and props. ⌘K / Ctrl+K or "/" opens it from anywhere.
 * The index (/search-index.json) is written by scripts/prerender.mjs; until it loads (or in dev,
 * where it doesn't exist) the page titles from the nav are searched.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { EcoDialog, EcoSearchField } from "vue-ecosphere";
import { DOCS, GROUPS } from "../nav";

interface Entry {
	title: string;
	path: string;
	group: string;
	summary?: string;
	components?: string[];
	headings?: string[];
	props?: string[];
}

withDefaults(defineProps<{ compact?: boolean }>(), { compact: false });

const router = useRouter();
const open = ref(false);
const query = ref("");
const active = ref(0);
const listId = "docs-search-results";
const groupLabel = (id: string) => GROUPS.find((g) => g.id === id)?.label ?? id;

const index = ref<Entry[]>(DOCS.map((d) => ({ title: d.title, path: d.path, group: d.group })));
let loaded = false;
async function load() {
	if (loaded) return;
	loaded = true;
	try {
		const res = await fetch("/search-index.json");
		if (res.ok) index.value = await res.json();
	} catch {
		/* offline or dev: the titles are enough */
	}
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

interface Hit {
	entry: Entry;
	score: number;
	/** What matched besides the title: a component, a section heading or a prop. */
	via?: string;
}

const results = computed<Hit[]>(() => {
	const words = norm(query.value).split(/\s+/).filter(Boolean);
	if (!words.length) return index.value.filter((e) => e.group === "guide").map((entry) => ({ entry, score: 0 }));
	const q = words.join(" ");
	const hits: Hit[] = [];
	for (const entry of index.value) {
		const title = norm(entry.title);
		const fields: [string[], number, string][] = [
			[entry.components ?? [], 6, "Component"],
			[entry.headings ?? [], 3, "Section"],
			[entry.props ?? [], 2, "Prop"],
		];
		const hay = norm([entry.title, groupLabel(entry.group), entry.summary ?? "", ...fields.flatMap((f) => f[0])].join(" "));
		if (!words.every((w) => hay.includes(w))) continue;
		let score = title === q ? 100 : title.startsWith(q) ? 60 : title.includes(q) ? 40 : 0;
		let via: string | undefined;
		if (score < 40) {
			for (const [list, weight, kind] of fields) {
				const m = list.find((x) => norm(x).includes(q));
				if (m) {
					score = Math.max(score, weight * 5);
					via ??= `${kind}: ${m}`;
				}
			}
		}
		if (norm(entry.summary ?? "").includes(q)) score += 4;
		hits.push({ entry, score: score + words.filter((w) => title.includes(w)).length * 5, via });
	}
	return hits.sort((a, b) => b.score - a.score).slice(0, 12);
});

watch(results, () => (active.value = 0));

function show() {
	open.value = true;
	load();
	nextTick(() => document.querySelector<HTMLInputElement>(`input[aria-controls="${listId}"]`)?.focus());
}

function go(hit?: Hit) {
	if (!hit) return;
	open.value = false;
	query.value = "";
	router.push(hit.entry.path);
}

function onKey(e: KeyboardEvent) {
	const n = results.value.length;
	if (e.key === "ArrowDown") {
		e.preventDefault();
		active.value = n ? (active.value + 1) % n : 0;
	} else if (e.key === "ArrowUp") {
		e.preventDefault();
		active.value = n ? (active.value - 1 + n) % n : 0;
	} else if (e.key === "Enter") {
		e.preventDefault();
		go(results.value[active.value]);
	}
}

watch(active, (i) => nextTick(() => document.getElementById(`${listId}-${i}`)?.scrollIntoView({ block: "nearest" })));

function onGlobalKey(e: KeyboardEvent) {
	const typing = (e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]");
	if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
		e.preventDefault();
		show();
	}
}
const isMac = ref(false);
onMounted(() => {
	document.addEventListener("keydown", onGlobalKey);
	isMac.value = /Mac|iPhone|iPad/.test(navigator.platform);
});
onBeforeUnmount(() => document.removeEventListener("keydown", onGlobalKey));
</script>

<template>
	<button v-if="compact" class="iconbtn" type="button" aria-label="Search the docs" @click="show">
		<i class="ri-search-line" aria-hidden="true"></i>
	</button>
	<button v-else class="finder docs-search__trigger" type="button" @click="show">
		<i class="ri-search-line finder__ico" aria-hidden="true"></i>
		<span class="docs-search__ph">Search components and docs</span>
		<kbd class="docs-search__kbd" aria-hidden="true">{{ isMac ? "⌘" : "Ctrl" }} K</kbd>
	</button>

	<EcoDialog v-model:open="open" title="Search the docs" class="docs-search">
		<EcoSearchField
			v-model="query"
			placeholder="Button, date picker, tokens, dark theme…"
			label="Search the docs"
			role="combobox"
			aria-autocomplete="list"
			aria-expanded="true"
			:aria-controls="listId"
			:aria-activedescendant="results.length ? `${listId}-${active}` : undefined"
			@keydown="onKey"
		/>
		<p class="caption docs-search__count" aria-live="polite">
			{{ query ? `${results.length} result${results.length === 1 ? "" : "s"}` : "Start with the guides, or type to search" }}
		</p>
		<ul :id="listId" class="docs-search__list" role="listbox" aria-label="Results">
			<li
				v-for="(h, i) in results"
				:id="`${listId}-${i}`"
				:key="h.entry.path"
				role="option"
				class="menu__opt docs-search__opt"
				:class="{ 'is-active': i === active }"
				:aria-selected="i === active"
				@mousemove="active = i"
				@click="go(h)"
			>
				<span class="docs-search__b">
					<span class="docs-search__t">{{ h.entry.title }}</span>
					<span class="caption docs-search__s">{{ h.via ?? h.entry.summary ?? "" }}</span>
				</span>
				<span class="caption docs-search__g">{{ groupLabel(h.entry.group) }}</span>
			</li>
			<li v-if="query && !results.length" class="caption docs-search__none" role="presentation">
				Nothing matches “{{ query }}”. Try a component name, such as table or dialog.
			</li>
		</ul>
	</EcoDialog>
</template>

<style scoped>
.docs-search__trigger { flex: 0 1 300px; min-width: 0; padding: 0 8px 0 0; cursor: pointer; text-align: left; font: inherit; }
.docs-search__ph { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-muted); font-size: 13px; }
.docs-search__kbd {
	flex: 0 0 auto; padding: 3px 6px; border: 1px solid var(--border); border-radius: var(--r-xs);
	background: var(--surface-sunken); color: var(--text-secondary); font: 500 11px/1 var(--font-ui);
}
.docs-search__count { margin: 10px 2px 6px; color: var(--text-secondary); }
.docs-search__list { list-style: none; margin: 0 -6px; padding: 0; max-height: min(420px, 55vh); overflow: auto; overscroll-behavior: contain; }
.docs-search__opt { cursor: pointer; }
.docs-search__opt.is-active { background: var(--accent-tint); }
.docs-search__b { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.docs-search__t { color: var(--text-primary); font-weight: 500; }
.docs-search__s { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-secondary); }
.docs-search__g { flex: 0 0 auto; color: var(--text-muted); }
.docs-search__none { padding: 12px 11px; color: var(--text-secondary); }
@media (max-width: 720px) { .docs-search__kbd { display: none; } }
</style>
