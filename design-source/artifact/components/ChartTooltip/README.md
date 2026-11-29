# ChartTooltip

A card that opens beside the column or point under the pointer or keyboard focus and lists everything at that position: the period as a title, a total, and one row per series with its key and value.

You provide the period label, the formatted figures, the series order and where the mark sits. The component provides the card, its rows and keys, the focus ring on the hit area and the dimming of the other columns. It replaces the one-line SVG `tipbox` wherever a point carries more than one figure; keep `tipbox` for a single number.

Markup. Put the card inside the chart's `chart__fig`, which is already `position:relative`, after the `svg`: `<div class="ctip" aria-hidden="true">`. Inside it:

- `ctip__t` holds the period ("October 2026", "Version 3").
- `ctip__total` holds the headline figure, with an optional `ctip__unit` after it ("total", "per unit").
- `ul.ctip__rows` holds one `li.ctip__row` per series. Give each row its slot class (`s1`…`s6`) and start it with the key the chart itself uses: `legend__sw` for bars and areas, `legend__key` for lines. Then `ctip__label` and `ctip__n`. A row without a slot class and key is a plain figure, such as a change.
- `ctip__note` holds one line of context ("Held until 1 July 2024").

List the rows in the order the marks sit on screen, top segment first, so the card reads in the same order as the column. Leave out the total when the figures do not add up to one amount (over and under, for example), and leave out the keys when there is one series.

Placement. The card is 220px wide, never wider than its frame, and the app sets `left` and `top` in pixels relative to `chart__fig`:

1. Put it 8px to the right of the mark. If that crosses the frame's right edge, put it 8px to the left instead.
2. Clamp `left` to 0 … frame width − card width.
3. Centre it vertically on the mark's data end (the cap of a column, the marker of a line), then clamp `top` to 0 … frame height − card height.

The card therefore never leaves the frame. In a narrow chart it may cover neighbouring columns, but never the page around the chart. It carries `pointer-events:none`, so the pointer keeps reaching the hit areas underneath. Show and hide it with the `hidden` attribute.

Interaction. Wire the behaviour in your app; the classes style the states but do not open anything on their own.

- Give every column or point a hit area that covers its whole band: `rect.hit` in a `plot`, `rect.mk-hit` in a line chart. Each one takes `tabindex="0"`, `role="img"` and an `aria-label` that states every value in the card, for example "October 2026: $74,900 total. Hardware $41,200, Services $22,100, Support $11,600."
- Give the `svg` `role="group"` and a label. Do not use `role="img"` on an interactive chart: it hides the hit areas from assistive technology.
- Pointer enter and focus open the card for that column and set `on` on its `pt` group. Pointer leave, blur and Escape close it. `.pt.on` and `.pt:focus-within` dim the other columns to 45%, as hover already does. On a line chart, `on` fills the hollow marker instead.
- The focus ring is a 2px `--border-focus` stroke around the hit area, so the whole column is outlined, not one segment.
- Keep the card `aria-hidden="true"`. The hit area's label already says everything, and exposing both reads the figures twice.
- Past about a dozen columns, prefer one tab stop for the chart with Left and Right moving between columns (a roving `tabindex`) over a tab stop per column.

Offer the same data as a table. Put a `Segmented` control in `chart__head`: `seg seg--tight` with `role="group"` and a label, two buttons "Chart" and "Table" with `aria-pressed`, the chosen one `on`. Table swaps the figure for a `tablewrap` holding a `table table--compact` with a `caption`, the figures in `col-num` cells and the newest period first. The table is the complete, accessible reading of the chart; the card is a convenience on top of it.

States:

- **Open.** `hidden` removed, the column `on`, the others dimmed.
- **Closed.** `hidden` set, nothing `on`.
- **No data for the period.** Keep the title, put "—" in `ctip__total` and say why in `ctip__note`. Never show a zero that is really a gap.
- **One value with its change.** A total with its unit, one plain row for the change, and a note.

Use it on any chart where a point carries several figures: stacked or grouped columns, several lines, over and under. Do not use it for a single number that the cap label or a `tipbox` already shows. Do not put links or buttons in it: the card closes when the pointer leaves the column, so nothing inside can be reached. If a period needs an action, let the column open a `Drawer` or go to a page.

Accessibility. The title, labels and unit use `--text-secondary` and the figures `--text-primary` on `--surface`, both above 4.5:1. The keys use the chart's own slot colours; the light blues (`--cat-2`, `--cat-4`) sit below 3:1 against `--surface`, so every row also names its series in words and lists in the same order as the marks. The card follows the pointer from column to column rather than staying open while the pointer moves onto it, which is the usual trade-off for chart tooltips; everything in it is also in the hit area's label and in the table, so nothing depends on reaching it. Escape dismisses it without moving focus.
