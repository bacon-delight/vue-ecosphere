# TableFixed

A wide table that scrolls sideways with the identifying column frozen at the left edge and the action column at the right.

You provide the columns and decide which two are pinned; the component provides the sticky positioning, the opaque backgrounds the pinned cells need, and the hairline edge that marks where the scroll begins. Pin with `is-pin` on the first column and `is-pin-end` on the last, and set the table's own `min-width` so there is something to scroll.

Pin the column that says *which row this is* and the one that acts on it — never a middle column, and never more than one at each edge: every pinned column is width taken from the data the reader came to compare. The pinned cells take the row's background in every state, so hover and selection stay unbroken across the freeze. If the table fits without scrolling, drop the pinning: a frozen column in a table that does not scroll is a border for its own sake.
