# DatePicker

A date field with a calendar glyph, and the `cal` month grid that opens from it in the popover layer.

You provide the value, the format hint and the month to show; the system provides the field, the panel surface (`menu`) and the day states. Keep the typed field editable — a calendar is faster for "a Tuesday near the end of the month" and typing is faster for a date already known.

Write the format as a `field__hint` (`DD/MM/YYYY`) rather than as placeholder text that vanishes on focus. Mark today with `is-today`, which draws a ring, and the chosen day with `is-sel`, which is the one filled shape in the grid — never both on the same day for different reasons. Days outside the month take `is-out` and stay clickable; a date the person may not pick is `disabled`, and the reason belongs in a `notice` beside the field, not in a tooltip.
