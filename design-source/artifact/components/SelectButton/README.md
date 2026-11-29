# SelectButton

A disclosure button that opens a `Menu`, for a choice a native `<select>` cannot show.

Every meaningful choice in an ERP carries something beside its name — a count, a capacity, a warning. `Block A · 9 rooms, 4 unassigned` is the actual decision; `Block A` is a guess at it. A native select renders one line of unstyled text and cannot show a badge, a second line or a disabled reason, so this is the control that replaces it.

It matches `input` exactly — 40px, `--r-md`, `--border-strong` — so it sits in an `fgrid` beside real inputs without a seam. The chevron rotates on `aria-expanded`, which is the same attribute a screen reader announces, so the visual and the announced state cannot drift apart.

Keep the trigger's text to the chosen value, not the label: the label is the `field__l` above it. If the list is short, unadorned and genuinely one line per option, a native select is still the better control.
