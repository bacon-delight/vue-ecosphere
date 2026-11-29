# BarChart

Magnitude compared across periods or categories, drawn as flat blue columns or bars on a quiet frame: solid fills, a small radius at the data end only, a light baseline, and the value or the scale only where it helps the reader.

You provide the periods or categories, their values and the headline figure. The chart provides the bands, the bars, the baseline, the labels or the scale, and the hover and focus layer with its `ChartTooltip`. Bars always grow from zero: a truncated baseline exaggerates every difference above it, and it is the one distortion readers never catch.

Forms. Each answers a different question:

- **Columns.** How much, period by period. Every cap carries its value in `barval`, so the chart needs no y-axis and no gridlines: one baseline, the columns and their labels.
- **Against last period.** Better or worse than last time. A `ghost` line in `--text-primary` crosses each column at the height last period reached, 6 units wider than the bar on each side. The y-axis and dashed `grid` lines carry the scale, so the caps stay unlabelled, and the legend names "This year" (a `legend__sw`) and "Last year" (a `legend__key` in `--text-primary`).
- **Stacked.** Parts of a whole over time. Segments take `s1`, `s2` and `s3` (`--cat-1` to `--cat-3`), largest at the bottom and in the same order in every column, separated by a 2px gap in the surface, never a stroke. Keep it to three or four segments: past that the middle segments have no shared baseline and stop being comparable. Print the total on each cap and give the latest period's parts in the legend.
- **Horizontal.** The form for long category names. The name sits left of the bar in `barname`, right-aligned by the stylesheet; the value sits after the tip in `barval barval--end`; nothing is rotated. A vertical `ax ax--strong` line marks zero.
- **Emphasis with a target.** One bar in `--accent`, the rest in `s-rest` (`--p1`, the lightest blue of the ramp), and the number they are judged against as a `target` hairline with its `targetl` label. Only the emphasised bar carries its value. This is usually the honest answer to "make this chart clearer".
- **Stacked over time, interactive.** The stacked form for a year or more of periods, when the reader needs every part of one period and not only the total. It keeps a y-axis: ticks step by a "nice" amount (1, 2, 2.5 or 5 times a power of ten, about four steps) over dashed `grid` lines, and only the latest total is printed, on its cap. Month labels thin to the width, counted back from the latest so it always shows. A `Segmented` Chart | Table toggle gives the same figures as a table.

Style:

- **Fills.** Solid, with no gradient, no rail or track behind the bar, and no halo or shadow. One series takes `--accent` (`s1` on the `svg`) or one step of the `--p` ramp; the bars are already told apart by position, so do not colour them one by one. Stacked or grouped series take `s1`, `s2` and `s3`.
- **Shape.** A 3px radius on the data end only: the top of a column, the right end of a horizontal bar, the bottom of a bar below zero. The end on the baseline is square. In a stack only the top segment is rounded.
- **Width.** A bar is 60% of its band and at most 64 units wide, so a row of columns reads as a group rather than as posts in a fence, and a short series does not turn into blocks.
- **Frame.** The baseline is `ax ax--strong`. Gridlines are `grid`, 1px dashed `--border`. Draw no vertical axis line and no tick marks: the `ytick` labels are enough.
- **Text.** Axis text is `--text-secondary`, 12px for `xl` and 11.5px for `ytick`, above 4.5:1 on `--surface`. The stylesheet centres `xl` on its column, so set only its `x`. The current period's label takes `xl on`, in `--accent`. Values (`barval`) are `--text-primary` at 12px in `--font-num`; a value set inside a filled bar takes `barval--in`.

Label the caps and drop the y-axis, or keep the axis and drop the caps: doing both prints every number twice. Sort by value unless the categories carry an order of their own (months, sizes, a scale).

Markup. A `chart` (or a `card`) holds the head, then a `chart__fig` with the `svg.plot` and a closed `ctip` after it. The `svg` takes `role="group"` and a label. Inside it, in this order:

- when the form has a scale, a `g` with `aria-hidden="true"` holding one `grid` line and `ytick` label per tick;
- one `g.pt` per period or category, holding its `path.bar` (or a `g.s1`, `g.s2` and `g.s3` with one `path.bar` each), any `ghost` or `barval`, and a `rect.hit` that covers the whole band at the full plot height;
- the `xl` labels, with `aria-hidden="true"`;
- the `target` and `targetl` when there is a target, then the `ax ax--strong` baseline.

States:

- **Hover and focus.** Hovering a `pt`, focusing its `hit`, or setting `on` on it dims the bars, ghosts and values of every other `pt` to 45%. The focused hit area takes a 2px `--border-focus` stroke around the whole band.
- **Tooltip open.** The `ctip` opens beside the bar and adds what the cap does not show: the change on the period before, last year and the change, every part of a stack, the share of the total, or the distance from the target.
- **Narrow.** At 360px the bands narrow, the bars keep 60% of them, and period labels thin to every second or third.
- **No data.** Replace the figure with `chart__empty` at the chart's height, so the card does not jump, and say what has to happen before bars appear.

Use it to compare amounts: per period, per category, or the parts of a total over a few periods. Do not use it for a value held until it changes (use `StepLineChart`), for a measurement sampled many times (use `LineChart` or `AreaChart`), for two opposed amounts in each period (use `DivergingBarChart`), or for one share of a whole (use a meter or `DonutChart`).

Accessibility. Follow the `ChartTooltip` contract. Each `rect.hit` takes `tabindex="0"`, `role="img"` and an `aria-label` that states every figure in its card, for example "October 2026: 71 requests closed, up 10 on September." The `svg` is a labelled group so the hit areas stay reachable, and the axis, labels and values are `aria-hidden`. Hovering or focusing a column sets `on` on its `pt`; Escape closes the card. Nothing is carried by colour alone: stacked parts are named in the legend, the card and the label, and the emphasised bar is also the only one with a value. Offer a Chart | Table toggle wherever the reader needs exact figures for many periods.
