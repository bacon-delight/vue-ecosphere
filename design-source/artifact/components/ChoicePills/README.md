# ChoicePills

Many small values chosen at once: sections, working days, the periods a subject may fall in.

Each pill is a 38px square minimum — the smallest target that stays comfortable in a grid of them — and grows only as wide as its label needs. Selected takes `--brand-violet-tint` with an `--accent` border and ink, the same fill a selected table row uses, so selection means one thing across the system.

`pill--add` is dashed and muted: it is the escape *from* the enumeration ("Stream instead", "Add a period"), not another value in it. Keep exactly one, at the end.

Reach for this when the values are short, the set is closed and the user will pick several. When the options need a sentence each, use checkboxes in a `fgrid`; when they filter a collection rather than set a value, use `FilterChips`; when exactly one applies, use `Segmented`.
