# Pagination

Paging for a table or a list: the count, an optional rows-per-page or go-to-page control, and the page row — in a full bar, a plain row, or prev / position / next.

You provide the range, the total, the current page and what each control does; the component provides the layout, the states and tabular figures that do not jitter as the numbers change. `pager--bar` drops the outer padding so it sits inside a `dtable__foot` or a card footer; the default row is for a list on the page; `pager--compact` is prev, position, next for a list with no numbers worth showing.

Say the range and the total in `pager__c` ("51–75 of 187"), not just the page number — the reader wants to know how much is left, and on a list the range is the answer. Keep at most seven page buttons and elide the rest with `pg--gap`; a row of twenty numbers is a scrollbar in disguise. Disable prev and next at the ends rather than hiding them, so the row does not change width as it is used. Offer rows-per-page only where the list is long enough for the choice to matter, and keep the page the reader is on when the size changes.
