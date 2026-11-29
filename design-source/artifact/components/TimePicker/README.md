# TimePicker

A time field with a clock glyph, and the `timelist` column of times that opens from it in the popover layer.

You provide the value, the step between options and the timezone note; the system provides the field, the panel and the selected state. Offer the times people actually pick — half-hours inside working hours, banded by `timelist__sec` — rather than every minute of the day, and let the field stay typed for anything the list does not hold.

Say which timezone the time is in as a `field__hint` whenever the reader might not be in it; a bare "09:30" is only unambiguous on a screen nobody shares. Keep the figures in `--font-num`, as the list does, so a column of times reads straight down.
