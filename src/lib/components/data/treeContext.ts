import type { InjectionKey, Ref } from "vue";
import type { EcoTreeNode } from "./types";

/** Shared state between `EcoTreeView` and its recursive `EcoTreeViewNode`s. */
export interface EcoTreeContext {
	selectable: Ref<boolean>;
	maxDepth: Ref<number>;
	tabId: Ref<string | null>;
	isOpen(id: string): boolean;
	isSelected(id: string): boolean;
	canSelect(node: EcoTreeNode): boolean;
	toggle(node: EcoTreeNode): void;
	activate(node: EcoTreeNode): void;
	retry(node: EcoTreeNode): void;
	more(node: EcoTreeNode): void;
	register(id: string, el: HTMLElement | null): void;
}

export const TREE_CTX: InjectionKey<EcoTreeContext> = Symbol("EcoTreeView");

export const hasKids = (n: EcoTreeNode) => !!(n.hasChildren || n.children?.length || n.state);
