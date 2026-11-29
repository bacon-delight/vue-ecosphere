# Table

The base table: a header, hairline-separated rows, a figure column and an optional compact density.

You provide the columns, the rows and the cell content; the table provides the frame (`tablewrap`), the header style, the separators and the hover fill. Hover is `--surface-sunken`, the same as the list row. Selection is a flat `--brand-violet-tint` across the row with a 3px `--accent` rule at its leading edge — the rule carries the state where the eye starts, the tint holds it across the width. It is deliberately not `--accent-tint`: that token is a low-chroma blue-grey and a whole row of it reads as disabled rather than chosen.

Put figures in a `col-num` cell: right-aligned and tabular, header included, so digits line up under their own name. Keep the identifying column first and give it `table__t` plus a `table__s` subtitle rather than a second column nobody sorts by. Do not stripe the rows — the hairline already separates them, and striping fights the selected state for the same signal. Reach for `table--compact` when the reader is scanning for one row among many, not to fit more of a table nobody asked to be dense.

Cells that are controls come from the Campus import. `tpick` is a cell that is a button: borderless until hovered, so a table of fifty of them is not a grid of buttons; dashed and `--text-disabled` under `tpick--empty`, which is what makes an unfilled slot findable by eye; `tpick--clash` in `--danger` when the value conflicts, so the problem is in the cell rather than in a panel elsewhere. `tcell`, `tname` and `tsub` are that import's spelling of `table__cell`, `table__t` and `table__s` and behave identically — use either, but not both in one table.
