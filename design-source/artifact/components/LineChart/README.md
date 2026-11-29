# LineChart

Change over time: a 2px line per series, a dot on the last point, and the value beside it.

You provide the series, the x labels and the scale; the chart provides the grid, the axis, the slot colours and the legend. One y-axis only — two measures on different scales are two charts, never a second axis on this one.

Label the end of each line rather than every point: a number on every dot is chaos and goes unread, and the axis carries the rest. Four series is the practical ceiling, and past that, or whenever the lines converge at the right edge, drop the end labels and let the legend carry identity. When one series is the point and the others are context, use the emphasis form — the one line in its slot colour, the rest in `--text-disabled` — which is almost always clearer than five colours competing.
