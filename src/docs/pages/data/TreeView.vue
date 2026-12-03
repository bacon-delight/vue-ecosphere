<script setup lang="ts">
import { ref } from "vue";
import { EcoTreeView, useEcoId } from "vue-ecosphere";
import type { EcoTreeNode } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const depot = (id: string, label: string, code: string): EcoTreeNode => ({ id, label, href: "#", meta: `${code} · Depot · No children` });

// Lazy branches: York loads, Hull fails the first time, both on first open.
const york: EcoTreeNode = { id: "york", label: "York branch", href: "#", meta: "1130 · Branch · 4 depots", hasChildren: true };
const hull: EcoTreeNode = { id: "hull", label: "Hull branch", href: "#", meta: "1140 · Branch · 2 depots", hasChildren: true };
let hullTries = 0;

const hierarchy = ref<EcoTreeNode[]>([
	{
		id: "group",
		label: "Northwind Group",
		href: "#",
		meta: "1000 · Organisation",
		path: true,
		children: [
			{
				id: "uk",
				label: "Northwind UK",
				href: "#",
				meta: "1010 · Organisation",
				path: true,
				badges: [{ label: "Parent", tone: "neutral" }],
				children: [
					{
						id: "north",
						label: "North region",
						meta: "1100 · Region · 5 branches",
						current: true,
						badges: [{ label: "Current", tone: "accent" }],
						more: { message: "Showing 3 of 5 branches", label: "Show 2 more" },
						children: [
							{
								id: "leeds",
								label: "Leeds branch",
								href: "#",
								meta: "1120 · Branch · 3 depots",
								children: [depot("lc", "Leeds Central depot", "1121"), depot("kirk", "Kirkstall depot", "1122"), depot("morley", "Morley depot", "1123")],
							},
							york,
							hull,
						],
					},
				],
			},
		],
	},
]);
const expanded = ref<string[]>(["north", "leeds"]);

function findNode(list: EcoTreeNode[], id: string): EcoTreeNode | undefined {
	for (const n of list) {
		if (n.id === id) return n;
		const c = n.children && findNode(n.children, id);
		if (c) return c;
	}
}
function load(node: EcoTreeNode) {
	const n = findNode(hierarchy.value, node.id);
	if (!n || n.children?.length) return;
	n.state = "loading";
	setTimeout(() => {
		if (n.id === "hull" && hullTries++ === 0) {
			n.state = "error";
			return;
		}
		n.state = undefined;
		n.children =
			n.id === "york"
				? [depot("yc", "York Central depot", "1131"), depot("clifton", "Clifton depot", "1132"), depot("acomb", "Acomb depot", "1133"), depot("heworth", "Heworth depot", "1134")]
				: [depot("hc", "Hull Central depot", "1141"), depot("hessle", "Hessle depot", "1142")];
	}, 900);
}
function onToggle(node: EcoTreeNode, open: boolean) {
	if (open) load(node);
}
function showMore(node: EcoTreeNode) {
	const n = findNode(hierarchy.value, node.id);
	if (!n?.children) return;
	n.children.push(
		{ id: "durham", label: "Durham branch", href: "#", meta: "1150 · Branch · 1 depot", state: "empty", stateText: "No child units to show. The depot may have moved since this page loaded." },
		{ id: "sheff", label: "Sheffield branch", href: "#", meta: "1160 · Branch · No children" },
	);
	n.more = undefined;
}

const limits: EcoTreeNode[] = [
	{
		id: "leeds",
		label: "Leeds branch",
		href: "#",
		meta: "1120 · Branch · 2 children",
		children: [
			{ id: "morley", label: "Morley depot", href: "#", meta: "1123 · Depot · 6 children", hasChildren: true },
			{ id: "leeds", label: "Leeds branch", href: "#", meta: "1120 · Branch · 2 children", hasChildren: true },
		],
	},
];
const limitsOpen = ref(["leeds"]);

const picker: EcoTreeNode[] = [
	{ id: "p-leeds", label: "Leeds branch", meta: "3 depots", children: [{ id: "p-lc", label: "Leeds Central depot" }, { id: "p-kirk", label: "Kirkstall depot" }, { id: "p-morley", label: "Morley depot" }] },
	{ id: "p-york", label: "York branch", meta: "4 depots", children: [{ id: "p-yc", label: "York Central depot" }, { id: "p-clifton", label: "Clifton depot" }, { id: "p-acomb", label: "Acomb depot" }, { id: "p-heworth", label: "Heworth depot" }] },
];
const pickLabelId = useEcoId("pick");
const pickOpen = ref(["p-leeds"]);
const picked = ref<string | string[] | null>("p-kirk");
const pickedLabel = () => picker.flatMap((n) => n.children ?? []).find((c) => c.id === picked.value)?.label ?? "nothing";

const code = `<EcoTreeView
  label="Hierarchy of North region"
  :nodes="nodes"
  v-model:expanded="expanded"
  @toggle="(node, open) => open && loadChildren(node)"
  @retry="loadChildren"
  @more="appendPage"
/>

// nodes: ancestors carry path: true, the current node current: true;
// a branch not loaded yet has hasChildren: true and state: "loading" | "error" | "empty" while it loads.`;
const codeReact = `const [expanded, setExpanded] = useState(["north", "leeds"]);

<EcoTreeView
  label="Hierarchy of North region"
  nodes={nodes}
  expanded={expanded}
  onExpandedChange={setExpanded}
  onToggle={(node, open) => { if (open) loadChildren(node); }}
  onRetry={loadChildren}
  onMore={appendPage}
/>

// nodes: ancestors carry path: true, the current node current: true;
// a branch not loaded yet has hasChildren: true and state: "loading" | "error" | "empty" while it loads.`;

const pickCode = `<p class="caption" id="pickLabel">Move 12 vehicles to</p>
<EcoTreeView
  selectable
  labelledby="pickLabel"
  :nodes="depots"
  v-model:expanded="open"
  v-model:selected="depot"
/>`;
const pickCodeReact = `const [open, setOpen] = useState(["p-leeds"]);
const [depot, setDepot] = useState<string | string[] | null>("p-kirk");

<p className="caption" id="pickLabel">Move 12 vehicles to</p>
<EcoTreeView
  selectable
  labelledby="pickLabel"
  nodes={depots}
  expanded={open}
  onExpandedChange={setOpen}
  selected={depot}
  onSelectedChange={setDepot}
/>`;

const props = [
	{ name: "nodes", type: "EcoTreeNode[]", description: "{ id, label, href?, meta?, icon?, badges?, current?, path?, note?, children?, hasChildren?, state?, stateText?, more?, selectable? }." },
	{ name: "v-model:expanded", type: "string[]", default: "[]", description: "Open branches. Keep it in the URL; open the current node by default." },
	{ name: "label / labelledby", type: "string", description: "Whose hierarchy this is (“Hierarchy of North region”)." },
	{ name: "tight", type: "boolean", default: "false", description: "Narrow-container spacing (tree--tight) for drawers and side panels." },
	{ name: "maxDepth", type: "number", default: "8", description: "Past this depth, nodes with children show a note instead of a toggle." },
	{ name: "selectable", type: "boolean", default: "false", description: 'Selection widget on the ARIA tree pattern: role="tree", roving tabindex, arrows, Home/End, type-ahead, Enter/Space.' },
	{ name: "v-model:selected", type: "string | string[] | null", default: "null", description: "Selected node id (an array with multiple)." },
	{ name: "multiple / selectParents", type: "boolean", default: "false", description: "Several selections; let nodes with children be selected too." },
	{ name: "@toggle", type: "(node, open) => void", description: "A branch opened or closed — load it the first time it opens." },
	{ name: "@retry / @more / @select", type: "(node) => void", description: "Retry a failed branch, append the next page, an item was selected." },
];
</script>

<template>
	<DocPage
		group="Data display"
		title="Tree view"
		summary="A hierarchy of links: the ancestor path down to the current node, then its children in branches that open and load the first time they open."
		:components="['EcoTreeView']"
	>
		<DemoBlock
			title="Ancestor path, current node and loaded branches"
			description="Open York (it loads) or Hull (it fails once; Retry). “Show 2 more” appends a page, including a branch that comes back empty."
			:code="code" :react="codeReact"
			column
		>
			<section class="card" aria-label="Hierarchy" style="max-width: 640px">
				<div class="card__head"><h3 class="card-title">Hierarchy</h3></div>
				<div class="card__body">
					<EcoTreeView v-model:expanded="expanded" label="Hierarchy of North region" :nodes="hierarchy" @toggle="onToggle" @retry="load" @more="showMore" />
				</div>
			</section>
		</DemoBlock>

		<DemoBlock title="Depth limit and a repeated unit" description="A node that repeats among its own ancestors never gets a toggle, so a cycle cannot loop requests." column>
			<div class="card" style="padding: 8px; max-width: 640px">
				<EcoTreeView v-model:expanded="limitsOpen" label="Hierarchy of Leeds branch" :nodes="limits" :max-depth="2" />
			</div>
		</DemoBlock>

		<DemoBlock title="Narrow container" description="tree--tight for a drawer or side panel on a wide screen." column>
			<div class="card" style="padding: 8px; max-width: 320px">
				<EcoTreeView v-model:expanded="expanded" tight label="Hierarchy of North region" :nodes="hierarchy[0].children ?? []" @toggle="onToggle" @retry="load" @more="showMore" />
			</div>
		</DemoBlock>

		<DemoBlock
			title="Selection widget"
			description="Tab into the tree, then use the arrow keys: Right opens or moves in, Left closes or moves to the parent, Enter or Space selects."
			:code="pickCode" :react="pickCodeReact"
			column
		>
			<div class="card" style="padding: 12px 8px; max-width: 360px">
				<p :id="pickLabelId" class="caption" style="margin: 0 0 4px 8px">Move 12 vehicles to</p>
				<EcoTreeView v-model:expanded="pickOpen" v-model:selected="picked" selectable :labelledby="pickLabelId" :nodes="picker" />
			</div>
			<p class="caption" aria-live="polite">Selected: {{ pickedLabel() }}</p>
		</DemoBlock>

		<PropsTable :rows="props" />
	</DocPage>
</template>
