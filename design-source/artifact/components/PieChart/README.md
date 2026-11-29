# PieChart

Part-to-whole at a glance: up to six slices, each a categorical slot, separated by a 2px gap in the surface rather than a border.

You provide the categories and their values; the chart provides the geometry, the slot colours and the legend. Slices run clockwise from twelve o'clock, largest first, so the reader's eye starts where the story is.

Use it only when the question is "roughly how is this split" and the parts differ enough to see. A pie cannot answer "which is bigger" when two slices are close — that is a bar chart, or the numbers themselves. Two slices is a stat tile or a meter, not a pie. Past six, the slices stop being readable: group the tail into "Other" or switch to a horizontal stacked bar. Always ship the legend with values beside it — a pie without numbers asks the reader to estimate angles, which nobody does well.
