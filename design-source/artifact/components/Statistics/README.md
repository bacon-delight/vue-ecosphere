# Statistics

The figures a dashboard leads with: an eyebrow, a value with its delta, a segmented bar and its legend.

You provide the label, the value, the change and the segments; the component provides the pairing, the tabular figures and the period control beside them. Every number here takes `--font-num` — a figure never wears the display face, at any size — and the value stays proportional while a column of numbers in a table stays tabular.

Lead with the number, not a chart: a single current value is a stat, and a one-bar bar chart is a stat that took up more room. Say what the delta is measured against ("vs last week") or leave it off, and colour it by direction only where up and down actually mean better and worse. For the shape of the same data over time reach for `LineChart`, for its parts `PieChart` or `DonutChart`, and for a comparison across categories `BarChart`.

## KPI tile

`card kpi` is one headline figure on its own card, and `kpis` lays several of them out in a row of equal-height tiles.

You provide the label, an icon name, the formatted value, the comparison and the helper text. The component provides the label row, the value type, the delta tones, the helper's place at the foot of the tile and the grid.

Markup. Inside `card kpi`, put `kpi__top` holding the `kpi__l` label and a decorative `kpi__ico` RemixIcon (`aria-hidden="true"`, in `--accent-quiet`), then the value in `kpi__v` (30px `--font-num`), then an optional `kpi__d` delta, then the `kpi__h` helper. Format the value before it reaches the tile ("$4.82M", "18,420"); the tile does not abbreviate.

- **Delta.** Write it as an arrow and words: `<i class="ri-arrow-up-line" aria-hidden="true"></i>Up 6.1%<span class="kpi__vs">vs April</span>`. The arrow and the word ("Up", "Down", "Unchanged") carry the direction, and `kpi__vs` names what it is measured against. The delta is neutral (`--text-secondary`) by default. Add `kpi__d--good` (`--success`) or `kpi__d--bad` (`--danger`) only where the direction is a judgement. The tone follows the judgement, not the arrow: returns going down take `kpi__d--good` with a down arrow, and units in stock going up stay neutral. Use `ri-arrow-right-line` with "Unchanged".
- **Nothing to compare.** Leave `kpi__d` out and say why in the helper ("No earlier 12 months stored to compare with"). Never show "0%" or a dash for a comparison that does not exist.
- **Helper.** `kpi__h` is free text in `--text-muted` at 12px: scope, split or source. It takes `margin-top:auto`, so helpers line up along the bottom of a row of tiles. Keep anything a reader must act on out of it.
- **Loading.** Keep the label and icon so the reader knows what is coming, set `aria-busy="true"` on the tile, put `skel kpi__sk kpi__sk--v`, `skel kpi__sk kpi__sk--d` and `skel kpi__sk kpi__sk--h` where the value, delta and helper go, and add `<span class="sr">Loading</span>`. The shimmer stops under `prefers-reduced-motion`, as all `skel` does.

Grid. `kpis` is `repeat(auto-fit,minmax(min(100%,220px),1fr))` with `--gap-card` between tiles. Tiles stretch to the tallest in their row, so values and helpers align. Four fit in a row at about 1000px; narrower, they wrap to three, two and one without a media query, and a row of fewer than four fills the width.

Use `kpis` where a dashboard opens on several figures side by side. Keep `stat` for a single figure with its period control in a `card__head`. Past about eight tiles, the page is a table of numbers; use `Table` instead.

Accessibility. The `kpi__l` label is the tile's name. Where a tile is a region of its own, make the label a heading (`h3.kpi__l`) or point `aria-labelledby` at it. The icon is decorative. Colour never carries the delta alone: there is always an arrow and a word.

## Value change

`vchange` shows one value moving from before to after: the old value struck through, an arrow, the new value and a signed percentage badge.

You provide the two formatted values, the signed change and the sentence a screen reader hears. The component provides the row: `vchange__old` struck through in `--text-secondary`, a `vchange__arr` arrow in `--text-muted`, `vchange__new` in `--text-primary` at weight 500, and a `badge` sized to the row.

Markup. Make every visual part `aria-hidden="true"` and start the row with a `.sr` sentence: "From 12.40 to 13.10, up 5.6%". Strike-through and arrows are not announced reliably, so the sentence is what a screen reader reads; build it from the same values as the visual row. Sign the badge: "+5.6%", or "−3.2%" with a true minus sign (U+2212).

- **Unchanged.** Drop the old value and the arrow, show the value with a "No change" badge, and read it as "4.50, unchanged". Striking out a value equal to its replacement says something changed.
- **No earlier value.** Show the new value with a "New" badge rather than a percentage of zero.
- **Tone.** The badge is `badge--neutral` by default, because a price going up is neither good nor bad in itself. Use `badge--success` or `badge--danger` only where up or down is plainly better or worse, and then say so in the sentence ("down 14.7%, an improvement").

List. `ul.vchanges` stacks several changes with a rule between them. Each `li` holds a `vchanges__t` heading, the `vchange` row and a `caption` with the unit and when it takes effect. The row wraps on narrow screens. Use it for price revisions and rate cards; past about eight changes, or where readers need to sort them, use a `Table` with the `vchange` row in a cell.
