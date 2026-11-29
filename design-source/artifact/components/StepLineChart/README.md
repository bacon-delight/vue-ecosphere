# StepLineChart

A value that holds until it changes — a price, a rate, a tier — drawn as a step-after line: flat while the value applies, a vertical step where it changed, and a hollow marker with its value at each change.

You provide the points (each an effective date or a version, and a value), the unit and how to format it. The chart provides the scale, the steps, the markers, where each label goes and which labels fit, and the hover layer.

Markup. A `chart` with a `chart__head` and `chart__fig`. The `svg` has `role="group"` and a label. Inside it:

- a `g` with `aria-hidden="true"` holding the unit as `ax__lbl` at the top left, one `ax` grid line and `ax__t ax__t--y` label per tick, the `ax__t ax__t--x` labels under the points, and the axis title as `ax__lbl` at the bottom left ("Effective date" or "Version");
- a `g.s1` holding `path.mk-line` and, for each point, a `g` with `circle.mk-dot.mk-dot--hollow`, `text.mk-val` and `rect.mk-hit`.

The path is step-after: `M x0,y0 H x1 V y1 H x2 V y2 …`, so each value runs flat to the next change and then steps. A `ctip` follows the `svg`.

Lay the chart out at the frame's measured width — a `ResizeObserver` on `chart__fig`, with a `viewBox` as wide as the frame — so type stays at its set size and the label thinning works from the real width. The preview's fixed `viewBox`es are snapshots of that layout at about 950px and at 360px.

Position on the x axis. By effective date, x is proportional to time, so a long gap between changes reads as a long flat. When versions have no dates you can trust, space the points evenly by version, title the axis "Version" and say so in the sub-title, so nobody reads the spacing as time. The first and last points sit 28 units inside the plot so their centred labels never spill.

Scale. The y axis does not start at zero; a price rarely does. It is padded by 40% of the range, but never by less than 8% of the highest value, so a 1% change cannot fill the plot and look like a crisis. Ticks sit at the lowest, middle and highest values when placed by date, and only at the lowest and highest when placed by version, because there every point is labelled.

Labels. A value label sits 12 units above its marker. On a fall it sits 20 units below instead: the step arrives from above, and a label on top would sit on the vertical. Labels thin to the width. The first and last are always kept; a middle label is kept only when it is at least 52 units from the last kept label and from the end (46 at narrow widths). The x labels thin the same way at 64 units for dates and 28 for versions. A thinned point keeps its marker, and its value is always in the tooltip and the table.

Colour. One series takes slot `s1`. `mk-dot--hollow` fills the marker with `--surface` and strokes it in the line's colour; the point that is open (`on`) fills solid.

Interaction. Follow the `ChartTooltip` contract. Each point's `rect.mk-hit` spans from halfway to the previous point to halfway to the next, at the full plot height, with `tabindex="0"`, `role="img"` and a label such as "From 1 November 2023: $11.60 per unit, down $0.50 from $12.10." The card shows the period as its title, the value with its unit as the total, one row for the change in money and per cent, and a note: "Held until …", or "Current price" on the last point.

States:

- **By effective date** and **by version**, as above.
- **Narrow.** At 360px the value and date labels thin out; the markers stay.
- **One point.** A single marker and its value, with no line.
- **No data.** Replace the figure with `chart__empty` at the chart's height and say when the line will start.

Use it for a value set by decision and held: prices, rates, limits, plan tiers. Do not use it for a measurement sampled over time, such as traffic or temperature; that changes between samples, so use `LineChart`, which joins the points directly. Do not overlay several step lines: their verticals interleave and become unreadable. Use small multiples on a shared scale, or a table.

Accessibility. The decorative axis is hidden; each change is one focusable hit area whose label gives the date, the value and the change. The Chart | Table toggle lists every change with its date, value and difference. Rises and falls are carried by position and by the signed change in words, never by colour.
