<script setup lang="ts">
/**
 * TreeViewNode — one `tree__node` of an EcoTreeView, rendering its own branch recursively.
 * Internal: use `EcoTreeView`.
 */
import { computed, inject } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import { TREE_CTX, hasKids } from "./treeContext";
import type { EcoTreeNode } from "./types";

defineOptions({ name: "EcoTreeViewNode" });

const props = defineProps<{
	node: EcoTreeNode;
	depth: number;
	setsize: number;
	posinset: number;
	ancestors: string[];
}>();
defineSlots<{ more?: (scope: { node: EcoTreeNode }) => unknown }>();

const ctx = inject(TREE_CTX)!;
const uid = useEcoId("tree");
const branchId = `${uid}-b`;

const sel = computed(() => ctx.selectable.value);
const repeat = computed(() => props.ancestors.includes(props.node.id));
const tooDeep = computed(() => props.depth + 1 >= ctx.maxDepth.value);
const kids = computed(() => hasKids(props.node));
/** Shows a toggle (nav) or is an expandable treeitem (select). */
const expandable = computed(() => kids.value && !repeat.value && !tooDeep.value && (sel.value || !props.node.path));
const isPath = computed(() => !sel.value && !!props.node.path && kids.value && !repeat.value && !tooDeep.value);
const open = computed(() => isPath.value || (expandable.value && ctx.isOpen(props.node.id)));
const selectableNode = computed(() => sel.value && ctx.canSelect(props.node));

const markIcon = computed(() => {
	if (repeat.value) return "ri-loop-left-line";
	if (sel.value && expandable.value) return "ri-arrow-right-s-line";
	const i = props.node.icon ?? "building-4-line";
	return i.startsWith("ri-") ? i : `ri-${i}`;
});
const note = computed(() => {
	if (props.node.note) return props.node.note;
	if (repeat.value) return "This unit repeats in the hierarchy, so it is not expanded again.";
	if (kids.value && tooDeep.value) return "Open this unit to explore deeper levels.";
	return undefined;
});
const childAncestors = computed(() => [...props.ancestors, props.node.id]);

const itemAttrs = computed(() =>
	sel.value
		? {
				role: "treeitem",
				"aria-level": props.depth + 1,
				"aria-setsize": props.setsize,
				"aria-posinset": props.posinset,
				"aria-expanded": expandable.value ? open.value : undefined,
				"aria-selected": selectableNode.value ? ctx.isSelected(props.node.id) : undefined,
				/* The item is the row, so its name is what the row shows (label, badges, meta, note)
				   and never the branch under it: the branch is the row's sibling, and `aria-level`,
				   `aria-setsize` and `aria-posinset` carry the hierarchy. No `aria-owns`, which
				   would put the branch's text back inside the item. */
				tabindex: ctx.tabId.value === props.node.id ? 0 : -1,
			}
		: {},
);

function setEl(el: unknown) {
	ctx.register(props.node.id, (el as HTMLElement | null) ?? null);
}
function onItemClick() {
	if (sel.value) ctx.activate(props.node);
}
</script>

<template>
	<li class="tree__node" :role="sel ? 'none' : undefined">
		<div class="tree__item" :class="{ 'is-current': node.current }" v-bind="itemAttrs" :ref="setEl" @click="onItemClick">
			<button
				v-if="!sel && expandable"
				class="iconbtn iconbtn--sm tree__tog"
				type="button"
				:aria-expanded="open"
				:aria-controls="branchId"
				:aria-label="`${open ? 'Collapse' : 'Expand'} children for ${node.label}`"
				@click="ctx.toggle(node)"
			>
				<i class="ri-arrow-right-s-line" aria-hidden="true"></i>
			</button>
			<span v-else class="tree__mark" aria-hidden="true"><i :class="markIcon"></i></span>
			<div class="tree__body">
				<div class="tree__name">
					<span v-if="node.current" class="tree__label" aria-current="page">{{ node.label }}</span>
					<a v-else-if="!sel && node.href" class="link" :href="node.href">{{ node.label }}</a>
					<span v-else class="tree__label">{{ node.label }}</span>
					<span v-for="b in node.badges" :key="b.label" class="badge" :class="`badge--${b.tone ?? 'neutral'}`"
						><span v-if="b.dot !== false" class="badge__dot" aria-hidden="true"></span>{{ b.label }}</span
					>
				</div>
				<p v-if="node.meta" class="tree__meta">{{ node.meta }}</p>
				<p v-if="note" class="tree__note"><i class="ri-information-line" aria-hidden="true"></i>{{ note }}</p>
			</div>
		</div>
		<ul
			v-if="expandable || isPath"
			class="tree__branch"
			:id="branchId"
			:role="sel ? 'group' : undefined"
			:hidden="!open"
			:aria-busy="open && node.state === 'loading' ? 'true' : undefined"
		>
			<template v-if="open">
				<template v-if="node.state === 'loading'">
					<li class="tree__state">
						<span class="sr" role="status">{{ node.stateText ?? `Loading children of ${node.label}` }}</span
						><span class="tree__skel" aria-hidden="true"><span class="skel"></span><span class="skel" style="width: 54%"></span><span class="skel" style="width: 32%"></span></span>
					</li>
					<li class="tree__state" aria-hidden="true">
						<span class="tree__skel"><span class="skel"></span><span class="skel" style="width: 42%"></span><span class="skel" style="width: 28%"></span></span>
					</li>
					<li class="tree__state" aria-hidden="true">
						<span class="tree__skel"><span class="skel"></span><span class="skel" style="width: 60%"></span><span class="skel" style="width: 30%"></span></span>
					</li>
				</template>
				<li v-else-if="node.state === 'error'" class="tree__state">
					<div class="notice" role="alert">
						<i class="notice__i ri-error-warning-line" aria-hidden="true"></i>
						<p class="notice__b"><b>Children did not load.</b> {{ node.stateText ?? "The server did not answer in time." }}</p>
						<span class="notice__a"><button class="btn btn--secondary btn--sm" type="button" @click="ctx.retry(node)">Retry</button></span>
					</div>
				</li>
				<li v-else-if="node.state === 'empty' || (node.children && !node.children.length && !node.hasChildren)" class="tree__state">
					<p class="tree__msg">{{ node.stateText ?? "No child units to show." }}</p>
				</li>
				<template v-else>
					<EcoTreeViewNode
						v-for="(c, i) in node.children"
						:key="c.id"
						:node="c"
						:depth="depth + 1"
						:setsize="node.children?.length ?? 0"
						:posinset="i + 1"
						:ancestors="childAncestors"
					>
						<template v-if="$slots.more" #more="{ node: n }"><slot name="more" :node="n" /></template>
					</EcoTreeViewNode>
				</template>
				<li v-if="node.more && node.state !== 'loading' && node.state !== 'error'" class="tree__state">
					<p class="tree__msg">{{ node.more.message }}</p>
					<slot name="more" :node="node">
						<button class="btn btn--secondary btn--sm" type="button" @click="ctx.more(node)">{{ node.more.label }}</button>
					</slot>
				</li>
			</template>
		</ul>
	</li>
</template>
