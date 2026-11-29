# TreeTable

Nested rows inside a table: a row with children gets a toggle in its name cell, and opening it loads that level's rows directly beneath it, indented one step per level, with their own loading, failed, empty and paging rows.

You provide the top-level rows, each row's child count and level, the child rows of each open row with their total, which rows are open and each level's page, and what Retry, Show more and the pager do. The component provides the indent, the toggle and the spacer that keeps names aligned, and the rows for a level that is loading, failed, empty, paged or blocked by a cycle. Everything else is `DataTable`: build the frame, header, top-level pager and column states from it. The classes open and load nothing on their own: wire the toggle, the request and focus in your framework.

Keep the open rows and each level's page in the URL with the rest of the table's query (for example `expanded=1100,1120` and a page key per parent), so an opened view can be shared, bookmarked and reached with Back.

**Markup.** Add `ttable` to the `table.table` inside the `dtable` frame, alongside `table--nowrap` and `table--sticky` as the table needs them. Every row stays a flat `tr` in one `tbody`, in reading order: a parent, then its children, then the parent's next sibling.

- **The level.** Set it on each row as `style="--ttable-depth:1"`, counting from 0 at the top level, where it can be left out. Each level indents by `--ttable-step` (24px). Set the step on `.ttable` to change it.
- **The name cell** is the row's `th scope="row"`, as in `DataTable`, holding `ttable__name`. A row with children starts with the toggle, `button.iconbtn.iconbtn--sm.ttable__tog` with `aria-expanded` and an `aria-label` that names the action and the row ("Expand children for York branch"). A row without children starts with `span.ttable__pad`, an empty `aria-hidden` 32px spacer, so every name at one level starts at the same edge. The toggle overlaps the cell's padding, so rows keep the table's height. Use one chevron, `ri-arrow-right-s-line`: it turns down while `aria-expanded="true"`.
- **The name** follows as `a.link` to the row's own page. For a second line, wrap the link and a `table__s` in `ttable__b`.
- **State rows** are `tr.ttable__state` with one `td` spanning every column. Give a state row the level of the rows it stands in for, one deeper than their parent, and its content lines up with those rows' names. State rows take no hover tint.

**States.**

- **A level loading.** Add one or two state rows, each holding a `skel` bar as in `DataTable`. Put the announcement in the first as `span.sr` with `role="status"` ("Loading children of Bristol branch") and set `aria-hidden="true"` on the rest. The rows above and below stay where they are.
- **A level that failed.** Add a state row holding a `notice` with `role="alert"`: "Children did not load.", what happened, and Retry as `btn btn--secondary btn--sm` in `notice__a`. Retry reloads that level only, and the rest of the table is unaffected.
- **An empty level.** When a row reported children but its level comes back empty, add a state row with `p.ttable__msg` ("No child units to show under Exeter branch.").
- **More rows than one page.** End the level with a state row holding `ttable__more`: a `ttable__msg` that counts what is shown and names the parent ("Showing 3 of 5 branches in North region"), and either "Show 2 more" (`btn btn--secondary btn--sm`) to append, or `pager pager--compact` with the range in the message ("26–50 of 60 branches in South region") and an `aria-label` that names the level ("Branches of South region"). Pick one of the two for the whole table. The top level keeps the `pager--bar` in `dtable__foot`.
- **A repeated row.** Track each level's ancestor IDs as you render it. A row whose ID is already among them never gets a toggle, so a cycle cannot loop requests. Put `ri-loop-left-line` in its `ttable__pad` and say why in a `table__s` ("Repeats higher up, so it is not expanded again.").

Child levels reuse the table's sort, search and filters, starting at page one with the default page size. When the filters hide every child of an open row, say so in its empty state rather than implying the row has none.

Use it when parent and child rows share columns worth comparing (counts, vehicles, status) and readers need to open a branch in place without losing the rest. Do not use it to show where one record sits among its parents (use `TreeView`), when levels have different columns (link each row to its own table instead), or for a fixed set of headings over a short list (use `rowgroup`).

**A table with disclosure buttons, not `role="treegrid"`.** The table keeps its native semantics, and each toggle is an ordinary button that Tab reaches in reading order. Screen-reader table commands still move by row and column, and the links in the cells work as links. A treegrid would need `aria-level`, `aria-setsize`, `aria-posinset` and `aria-expanded` on every row, one tab stop with arrow keys across every row and cell, Right and Left to open and close, and Enter to step into a cell's own controls. That model takes away the table commands readers already use, and screen-reader support for it is uneven. Use `role="treegrid"` only when the rows are themselves a selection or editing surface, such as a file manager where readers select rows and move between cells with the arrow keys. Here they are rows of links to open.

**Accessibility.**

- Indentation is visual only, so state each row's place in words as well: a Parent column (as in the preview), a Kind column, or an `sr` "level 2" in the name cell. Say in the `caption` that a row with a toggle lists its child units directly below it.
- Leave out `aria-controls` on the toggle: child rows are siblings in the `tbody`, with no single element to point at. `aria-expanded` carries the state.
- Keep focus on the toggle while its level opens, loads, fails, pages and closes.
- Abort a level's request when its row closes or the table leaves the page, and ignore late answers.
- The toggle's label is read as part of the row header, so keep it short and let it name the row.
