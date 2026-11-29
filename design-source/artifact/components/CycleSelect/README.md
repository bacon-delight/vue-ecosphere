# CycleSelect

The control that says which cycle, year or term the whole screen is showing.

Some screens are meaningless without their scope: an applicants table is a list of nobody until you know the admission cycle. That scope is a header control, not a filter inside the table, because it governs every figure on the page rather than narrowing one list.

The key sits *inside* the button in small caps — `Cycle 2027–28`, not a bare `2027–28` — and that is what makes it read as a statement about the page rather than as a filter someone has applied. Figures are tabular so the button does not resize as the value changes, and the chevron rotates on `aria-expanded`, which is also what a screen reader announces.

It opens a standard `Menu`, widened to 300px by `cycmenu` so each option has room for a date range or a status beside its name. Put it first in `pacts`, ahead of the buttons: scope is read before action.
