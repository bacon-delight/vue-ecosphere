# LoadingState

The three stand-ins a region shows while its data is fetched: a skeleton with `role="status"` while loading, a `notice` with Retry if the fetch fails, and an `empty` state or a one-line note if it returns nothing; once data arrives, the content replaces them.

You provide the loading flag, the error text, whether the result is empty, and what Retry does. The component provides the layout of the skeleton (`loading` and its variants) and composes the existing `skel`, `skelrow`, `notice`, `empty` and `body-sm` for the rest. Show exactly one of the four at a time, in this order: loading, then error, then empty, then content. Never show an empty state for a failed fetch, and do not keep the previous content on screen beside a skeleton.

**View or panel.** `loading` is a grid with the card gap and 24px above and below. Put a 24px `skel` about 35% wide for the heading, then three `skelrow` rows, then a visually hidden `sr` span with the label ("Loading invoices…"). Give the `loading` element `role="status"` and an `aria-label` with the same words. Mark the skeleton shapes `aria-hidden="true"`, and set `aria-busy="true"` on the region whose content is being replaced. Shape the skeleton like the content it stands in for: rows for a list, bars for a table, a block for a chart.

**Error.** A `notice` with a bold first sentence saying what did not load ("Invoices could not load."), then the reason in plain words, and a Retry `btn btn--secondary btn--sm` in `notice__a` (or `btn--tertiary` inside a dense drawer). Retry runs the same fetch again and returns to the loading state.

**Empty.** For a whole view, use `empty` with an `empty__ico`, an `empty__t` ("No invoices yet") and an `empty__h` saying how items will arrive. Inside a card, a section or a tree branch, use one `body-sm` line instead ("No credits on this invoice."); a full empty state there is out of proportion.

**Inline variants.**

- **`loading--inline`** drops the padding and tightens the gap to 8px, for a card body, a drawer section or a list item. Start with a visible `body-sm` line saying what is loading ("Loading charges for this invoice…"), then the shapes: 32px bars for table rows, or a `skelrow` for a list (its side padding is removed here). The visible line is the status text, so no `sr` span is needed. On a list item inside a `ul`, put `aria-busy="true"` on the `ul`.
- **`loading--line`** is one line, 40px high so it occupies the space of the control it stands in for: a 72px `skel` and a `body-sm` label ("Loading cost centres…"). Use it in a form where one field's options are fetched. If that fetch fails, show a `field__err` with `role="alert"` and a `link` button labelled Retry in place of the line.

Use it for any region filled by a request: a page, a card, a drawer section, a tree branch, a field's options. Keep the frame around the region (the card head, the drawer title, the field label) in place while it loads, so the layout does not jump. For a request that usually returns in under about 300ms, delay showing the skeleton by that long, so fast loads do not flash. For tables, follow the states in `DataTable`, which keeps its header and puts skeleton rows in the body.

Accessibility: one `role="status"` per loading region, named with what is loading. Live regions announce changes more reliably when the status element is already in the page, so where you can, keep a persistent status container and swap its text rather than inserting a new one. The error notice keeps its Retry as a real button that keyboard users reach in order. Do not move focus when a load finishes on its own. When Retry is pressed, the notice and its button leave the page, so move focus to the region's heading (with `tabindex="-1"`) instead of letting it fall back to the top of the page.
