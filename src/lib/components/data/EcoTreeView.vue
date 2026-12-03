<script setup lang="ts">
/**
 * TreeView — a hierarchy: the path of ancestors down to the current node, then that node's
 * children in branches that open with a disclosure button, tied to their parent by connector
 * lines. By default it follows the ARIA disclosure pattern (names are links, toggles are
 * buttons, Tab moves through them). With `selectable` it becomes a selection widget on the
 * full ARIA tree pattern: `role="tree"`, one roving tab stop, Up/Down, Right/Left to open,
 * close or move, Home/End, type-ahead, and Enter/Space to select (`v-model:selected`).
 * Open branches live in `v-model:expanded`; listen to `toggle` to load a branch the first
 * time it opens. A node that repeats among its ancestors is never expanded again.
 */
import { computed, nextTick, provide, ref, toRef } from "vue";
import EcoTreeViewNode from "./EcoTreeViewNode.vue";
import { TREE_CTX, hasKids } from "./treeContext";
import type { EcoTreeNode } from "./types";

defineOptions({ name: "EcoTreeView" });

const props = withDefaults(
	defineProps<{
		nodes: EcoTreeNode[];
		/** Accessible name: whose hierarchy this is ("Hierarchy of North region"). */
		label?: string;
		/** Id of a visible element naming the tree. */
		labelledby?: string;
		/** Narrow container spacing (`tree--tight`). */
		tight?: boolean;
		/** Selection widget (`role="tree"`) instead of navigation. */
		selectable?: boolean;
		/** Allow several selected items (`v-model:selected` is an array). */
		multiple?: boolean;
		/** In a selectable tree, let nodes with children be selected too. */
		selectParents?: boolean;
		/** Levels shown before deeper nodes stop offering a toggle. */
		maxDepth?: number;
	}>(),
	{ maxDepth: 8 },
);

const expanded = defineModel<string[]>("expanded", { default: () => [] });
const selected = defineModel<string | string[] | null>("selected", { default: null });

const emit = defineEmits<{
	toggle: [node: EcoTreeNode, open: boolean];
	select: [node: EcoTreeNode];
	retry: [node: EcoTreeNode];
	more: [node: EcoTreeNode];
}>();

const openSet = computed(() => new Set(expanded.value));
const isOpen = (id: string) => openSet.value.has(id);
const selArr = computed(() => (Array.isArray(selected.value) ? selected.value : selected.value ? [selected.value] : []));
const isSelected = (id: string) => selArr.value.includes(id);
const canSelect = (n: EcoTreeNode) => n.selectable ?? (props.selectParents || !hasKids(n));

/** Visible items in order, for keyboard movement (selectable mode). */
interface Vis {
	node: EcoTreeNode;
	parent: string | null;
	expandable: boolean;
}
const visible = computed(() => {
	const out: Vis[] = [];
	const walk = (list: EcoTreeNode[], depth: number, anc: string[], parent: string | null) => {
		for (const n of list) {
			const expandable = hasKids(n) && !anc.includes(n.id) && depth + 1 < props.maxDepth;
			out.push({ node: n, parent, expandable });
			if (expandable && isOpen(n.id) && !n.state && n.children?.length) walk(n.children, depth + 1, [...anc, n.id], n.id);
		}
	};
	walk(props.nodes, 0, [], null);
	return out;
});

const focusId = ref<string | null>(null);
const tabId = computed(() => {
	const ids = visible.value.map((v) => v.node.id);
	if (focusId.value && ids.includes(focusId.value)) return focusId.value;
	const s = selArr.value.find((id) => ids.includes(id));
	return s ?? ids[0] ?? null;
});

const els = new Map<string, HTMLElement>();
function register(id: string, el: HTMLElement | null) {
	if (el) els.set(id, el);
	else els.delete(id);
}

function setOpen(node: EcoTreeNode, open: boolean) {
	if (isOpen(node.id) === open) return;
	expanded.value = open ? [...expanded.value, node.id] : expanded.value.filter((x) => x !== node.id);
	emit("toggle", node, open);
}
function toggle(node: EcoTreeNode) {
	setOpen(node, !isOpen(node.id));
}
function select(node: EcoTreeNode) {
	if (props.multiple) {
		const cur = selArr.value;
		selected.value = cur.includes(node.id) ? cur.filter((x) => x !== node.id) : [...cur, node.id];
	} else {
		selected.value = node.id;
	}
	emit("select", node);
}
function activate(node: EcoTreeNode) {
	focusId.value = node.id;
	const v = visible.value.find((x) => x.node.id === node.id);
	if (canSelect(node)) select(node);
	else if (v?.expandable) toggle(node);
}

async function focusItem(id: string | undefined) {
	if (!id) return;
	focusId.value = id;
	await nextTick();
	els.get(id)?.focus();
}

function onFocusin(e: FocusEvent) {
	for (const [id, el] of els) if (el === e.target) focusId.value = id;
}

function onKeydown(e: KeyboardEvent) {
	if (!props.selectable) return;
	// Only keys pressed on a treeitem move through the tree; a Retry or Show-more button inside a
	// branch keeps its own Enter and Space.
	if (![...els.values()].includes(e.target as HTMLElement)) return;
	const list = visible.value;
	const i = list.findIndex((v) => v.node.id === tabId.value);
	if (i < 0) return;
	const cur = list[i];
	let handled = true;
	switch (e.key) {
		case "ArrowDown":
			focusItem(list[i + 1]?.node.id);
			break;
		case "ArrowUp":
			focusItem(list[i - 1]?.node.id);
			break;
		case "Home":
			focusItem(list[0]?.node.id);
			break;
		case "End":
			focusItem(list[list.length - 1]?.node.id);
			break;
		case "ArrowRight":
			if (cur.expandable && !isOpen(cur.node.id)) setOpen(cur.node, true);
			else if (cur.expandable && list[i + 1]?.parent === cur.node.id) focusItem(list[i + 1].node.id);
			break;
		case "ArrowLeft":
			if (cur.expandable && isOpen(cur.node.id)) setOpen(cur.node, false);
			else if (cur.parent) focusItem(cur.parent);
			break;
		case "Enter":
		case " ":
			activate(cur.node);
			break;
		default:
			if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
				const ch = e.key.toLowerCase();
				const order = [...list.slice(i + 1), ...list.slice(0, i + 1)];
				focusItem(order.find((v) => v.node.label.toLowerCase().startsWith(ch))?.node.id);
			} else handled = false;
	}
	if (handled) {
		e.preventDefault();
		e.stopPropagation();
	}
}

provide(TREE_CTX, {
	selectable: toRef(() => !!props.selectable),
	maxDepth: toRef(() => props.maxDepth),
	tabId,
	isOpen,
	isSelected,
	canSelect,
	toggle,
	activate,
	retry: (n) => emit("retry", n),
	more: (n) => emit("more", n),
	register,
});
</script>

<template>
	<ul
		class="tree"
		:class="{ 'tree--tight': tight }"
		:role="selectable ? 'tree' : undefined"
		:aria-label="label"
		:aria-labelledby="labelledby"
		:aria-multiselectable="selectable && multiple ? 'true' : undefined"
		@keydown="onKeydown"
		@focusin="onFocusin"
	>
		<EcoTreeViewNode
			v-for="(n, i) in nodes"
			:key="n.id"
			:node="n"
			:depth="0"
			:setsize="nodes.length"
			:posinset="i + 1"
			:ancestors="[]"
		>
			<template v-if="$slots.more" #more="scope"><slot name="more" v-bind="scope" /></template>
		</EcoTreeViewNode>
	</ul>
</template>
