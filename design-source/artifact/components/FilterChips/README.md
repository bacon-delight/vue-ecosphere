# FilterChips

One chip per filterable column, each opening its own menu: a checklist of options, a minimum and maximum, or one exact value.

You provide the columns that can be filtered, each one's kind (options, range or exact), the current values and what happens when they change. The component provides the chip in its idle and active states, the summary of what is chosen, the clear control and the three menus. Wire opening, focus and closing with your framework's popover or dropdown primitive, and anchor the menu to the whole chip (the `fil` wrapper), not to the label button after the ×, so the menu lines up with the chip's left edge.

**The chip.** An idle chip is the column name and a chevron. Once it has a value, `chip.is-on` shows the column as `chip__k`, the first value as `chip__v` (cut to 15 characters with an ellipsis), the number of further values as `chip__n` ("+2"), and a `chip__x` that clears that one filter. Keyboard focus rings the whole chip, × included, so the chip reads as one control. Put the row's "Clear filters" link after the last chip, or at the end of the table's search line. Show it only while something is filtered.

**Options** (`role="menu"`, `menuitemcheckbox` per option). Up to ten options show without scrolling, in a `menu__list` 368px high. Past ten, add `menu__find` at the top so the reader can type instead of scrolling. When the search matches nothing, show `menu__empty` naming what was typed. The footer counts what is chosen and offers Clear. A filter that applies as each box is ticked needs no Apply button. Add Apply only where each change costs a slow reload, and then keep Clear all beside it.

**Range** (`menu--form`, `fform fform--pair`). Minimum and maximum side by side as `input--num`, with the unit in the label ("Age (days)"). Either end may stay empty for an open range. When the minimum is above the maximum, show one `field__err` across both fields and disable Apply. Never swap the values silently. The chip summarises a range as "10–50", "≥ 10" or "≤ 50".

**Exact value** (`menu--form`, `fform`). One text field labelled "<Column> equals", with a hint about what counts as a match. Use it for identifiers and references where a checklist would be thousands long.

Keep the chips in the same order as the table's columns. Filters belong in the URL with the rest of the view's state, so a filtered view can be shared, bookmarked and reached with Back.
