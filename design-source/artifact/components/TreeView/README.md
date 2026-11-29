# TreeView

A hierarchy of links: the path of ancestors down to the current node, then that node's children in branches that open with a disclosure button and load the first time they open, each tied to its parent by connector lines.

You provide the ancestors in order from the root, the current node, each node's name, link, metadata and child count, and the children of each open branch with their total. You also provide which branches are open, each branch's page, and what Retry, Show more and the pager do. The component provides the indents and connector lines, the row layout, the toggle, the current-node tint and badges, and the loading, failed, empty, paging and limit states. The classes open and load nothing on their own: wire the toggle, the request and focus in your framework.

Keep the open branches and each branch's page in the URL, so a shared, bookmarked or refreshed link shows the same tree. Open the current node by default and record a collapse explicitly, so the default and a saved choice never disagree.

**Markup.** The root is `ul.tree` with an `aria-label` that says whose hierarchy it is ("Hierarchy of North region"). Each node is `li.tree__node` holding a `tree__item` and, when it has children, a `ul.tree__branch` with an `id`.

- **`tree__item`** is a two-column row. The first column is the toggle, `button.iconbtn.iconbtn--sm.tree__tog` with `aria-expanded`, `aria-controls` pointing at the branch, and an `aria-label` that names the action and the node ("Expand children for York branch"). A node that cannot open takes `span.tree__mark` instead, an `aria-hidden` icon. Use one chevron, `ri-arrow-right-s-line`: it turns down while `aria-expanded="true"`, so never swap icons.
- **`tree__body`** holds `tree__name` and `tree__meta`. Put the node's link (`a.link`) first in `tree__name`, then its badges. Put the ID, kind and child count in `tree__meta` ("1130 · Branch · 4 depots"), and "No children" for a leaf.
- **The ancestor path.** Render each ancestor as a node whose only branch holds the next ancestor, ending at the current node. Ancestors take a `tree__mark`, not a toggle: the path is context, not something to browse sideways. Give the immediate parent a `badge badge--neutral` reading "Parent".
- **The current node.** Add `is-current` to its `tree__item` for the `--brand-violet-tint` ground. Show its name as plain `span.tree__label` with `aria-current="page"`, not as a link to the page the reader is on, and follow it with a `badge badge--accent` reading "Current". Open its branch by default.

**States.** Each state is an `li.tree__state` inside the branch, so it lines up with the children it stands in for and gets their connector.

- **Loading.** Set `aria-busy="true"` on the branch and fill it with two or three `tree__skel` rows (a `skel` for the mark and two `skel` lines). Hide all but the first from assistive technology, and put the announcement in the first as `span.sr` with `role="status"` ("Loading children of York branch").
- **Failed.** Put a `notice` with `role="alert"` in the branch: "Children did not load.", what happened, and Retry as `btn btn--secondary btn--sm` in `notice__a`. Retry reloads that branch only.
- **Empty.** When a node reported children but the branch comes back empty, because they moved since the page loaded, show `p.tree__msg` ("No child units to show.").
- **More children than one page.** End the branch with a `tree__state` holding a `tree__msg` and one control. Use "Show 25 more" (`btn btn--secondary btn--sm`) to append the next page, with the message counting what is shown ("Showing 25 of 140 depots"). Use `pager pager--compact` instead when a branch can run to hundreds of children, so the rows hold still, with the range in the message ("26–50 of 140 depots") and an `aria-label` on the pager that names the branch ("Depots of Leeds branch"). Clamp a page number from a shared link to the last page.
- **Limits.** Check every node against its own ancestor line before rendering it. A node that repeats there takes a `tree__mark` with `ri-loop-left-line` and a `p.tree__note` ("This unit repeats in the hierarchy, so it is not expanded again."), and never gets a toggle, so a cycle cannot loop requests. Past a fixed depth (eight levels is a sensible limit), show nodes that have children without a toggle and with a `tree__note` ("Open this unit to explore deeper levels."). Put `tree__note` inside `tree__body`, after `tree__meta`, with an `aria-hidden` icon first.

**Narrow screens.** Each level indents 40px: `--tree-step` (24px, which puts the connector under the parent's toggle) plus `--tree-arm` (16px, the horizontal connector). Below 640px both shrink, to 0 and 8px, so deep trees still fit a phone. Add `tree--tight` for the same spacing in a narrow container on a wide screen, such as a drawer or side panel. Both properties can be set on `.tree` directly.

Use it to show where a record sits in a hierarchy and let the reader move to its parents, siblings and children, each of which has its own page. Do not use it for a flat list (use `listrow`), for comparing figures across levels (use `TreeTable`), or for choosing nodes as a form value (use the ARIA tree pattern below).

**Disclosure, not `role="tree"`.** This component follows the ARIA disclosure pattern on nested lists, because its nodes are navigation: each name is an ordinary link and each toggle an ordinary button. Tab moves through them in reading order, Enter follows a link or toggles a branch, and screen readers announce the list nesting and item counts without a custom keyboard model.

Use the full ARIA tree pattern instead when the tree is a selection widget rather than navigation: choosing the depot to move vehicles to, picking units to include in a report, or a folder picker. Then:

- Put `role="tree"` and a label on the root `ul`, `role="group"` on each `tree__branch`, and `role="treeitem"` on each `tree__node`, with `aria-level`, `aria-setsize` and `aria-posinset` (needed because branches load lazily), `aria-expanded` on items with children, and `aria-selected` (or `aria-checked` for several choices).
- Name each treeitem with `aria-labelledby` pointing at its `tree__label`. Otherwise its name takes in every child's.
- Put no links or buttons inside items: the item itself is the control. Use a `tree__mark` holding the chevron in place of the toggle. It turns down when its item has `aria-expanded="true"`.
- Give the tree one tab stop, moved with a roving `tabindex`. Down and Up move to the next and previous visible item. Right opens a closed item or moves to its first child, and Left closes an open item or moves to its parent. Home and End go to the first and last item, typing a name jumps to it, and Enter or Space selects. Keep focus on an item while its branch loads.
- The classes cover it: a selected item takes `--accent-tint` with a 3px `--accent` bar, keyboard focus is drawn on the row rather than around the whole subtree, and rows show a pointer and a hover tint.

**Accessibility.**

- Keep a branch's element in the DOM with `hidden` while it is closed, so `aria-controls` always points at something, or drop `aria-controls` while the branch is absent.
- Keep focus on the toggle while its branch opens, loads, fails, pages and closes. Never move focus into the branch on its own.
- Abort a branch's request when it closes or leaves the page, and ignore late answers, so a stale response never replaces newer rows.
- The badges carry "Parent" and "Current" as text. Icons and chevrons are `aria-hidden`.
- The connector lines (`--border-strong`) are decorative: the list nesting and the indent carry the structure.
- `tree__meta` is 12px `--text-muted` metadata. State messages and notes use `--text-secondary`, because the reader acts on them.
