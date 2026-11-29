# PageGrid

The four column shapes an ERP screen needs, and the section header that separates them.

`cg--2` and `cg--3` are auto-fit grids for cards — they reflow on their own and need no breakpoint. `cg--rail` is a working column beside a fixed `--rail-w` rail, for a screen where something is edited on the left and summarised on the right. `cg--studio` is the three-pane shape the paper editor uses: a fixed source list, a fluid middle, a fixed inspector.

All four collapse to a single column at 1240px. A rail that narrows into a thin column is worse than a rail that becomes a row underneath, so they stack rather than shrink.

`csec` is the section below the fold: a display-face heading at 15px with one link or control opposite it, `--gap-section` clear of what came before. `cline` and `crow` are the two inline arrangements that recur inside them — a single row of items that must stay on one line, and a wrapping row of chips, badges and meters.
