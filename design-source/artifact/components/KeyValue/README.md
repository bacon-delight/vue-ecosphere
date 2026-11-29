# KeyValue

A real `<dl>` for the facts of a record: term in `--text-muted`, value in `--text-primary`.

The label column is `auto`, so it hugs the longest term rather than being guessed at, and the value column is `minmax(0,1fr)`, so a long value wraps inside its column instead of pushing the grid wider than the card holding it. That pair is the whole component; everything else follows from using the right element.

Use `num` on figures so a column of them aligns. Keep it to facts that are read, not edited — the moment a value needs changing in place it belongs in a form, or in a `Table` with a `tpick` cell.

Prefer it over a two-column table for a single record. A table implies rows you can sort and compare; a description list says these are the properties of one thing, and screen readers announce it that way.

## Facts grid

`kv kv--grid` lays a record's facts out in columns, term over value, for a record with more facts than a two-column list can show without running long.

You provide the facts, already formatted, and the section headings. The component provides the columns, the term-over-value pairing and the wrapping. The columns are `repeat(auto-fit,minmax(min(100%,220px),1fr))`, so a 900px card shows three and a 260px rail shows one, with no media query.

Markup. Wrap each `dt` and its `dd` in a `div`, which is valid inside `dl` and lets the grid place the pair as one cell. The term is `--text-muted` at 12px and the value `--text-primary` at 13px. The grid reads left to right, then down, so put the facts a reader looks for first.

- **Empty values.** Show an em dash and give screen readers words for it: `<dd class="kv__empty"><span aria-hidden="true">—</span><span class="sr">Not recorded</span></dd>`. `kv__empty` mutes the dash. Never leave a `dd` blank or drop the fact, because a missing value is information.
- **Booleans** read "Yes" or "No". Not a tick on its own, and never "true" or "false".
- **Long values and identifiers** wrap anywhere (`overflow-wrap:anywhere`), so an order number or a URL breaks inside its column instead of widening the card. Put `num` on identifiers and figures.
- **Section headings.** Put a heading with `kv__h` before each `dl`, at the level that fits the page (`h3` inside a card). A `kv__h` that follows a `kv` gets 24px above it. Group facts by what a reader is looking for ("Product", "Stock and pricing"), not by the table they came from.

Use the plain `kv` for up to about six facts, where the hugging label column reads fastest. Use `kv--grid` for a full record: a product, an order, an account. A screen reader announces each term with its value, in source order, exactly as for the plain list.
