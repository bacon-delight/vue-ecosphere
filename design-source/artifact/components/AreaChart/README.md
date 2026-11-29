# AreaChart

One series over time, drawn the way the system's own cards draw it: a smoothed curve, a gradient that fades from 22% to nothing at the baseline, a dot on every point, and a tooltip per point on hover.

You provide the series, the period label and the headline figure; the chart provides the curve, the fade, the dots and the hover layer. The fill says "this is a quantity accumulating" — requests received, storage used — so it belongs to a volume, never to a rate or an average, where the area under the line means nothing.

Lead with the number. The plot carries no y-axis on purpose: the figure and its delta sit above it in a `card__head`, the month labels sit under it with the current one in accent, and the per-point tooltip carries the rest. That is what makes it read as a card rather than a report.

Keep it to one series — two gradients stacked hide each other and invite the reader to compare areas, which nobody can do. When you need to compare, use `LineChart`, or split into small multiples on a shared scale as the third example does, dropping the labels and the head at that size.
