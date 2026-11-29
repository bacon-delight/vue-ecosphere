# BarList

A ranked list of named values, each row with a two-line label, its value, its share of the total and a bar scaled to the largest item.

You provide the items in rank order, each one's formatted value and share, each bar's width as a percentage of the largest value, and the links, if rows have them. The component provides the row layout, the share column, the bars, the group title, the "Show all" footer and the empty state. Compute the widths yourself: the largest item gets `width:100%` and every other one `value ÷ largest × 100`. The share is a different number, the item's part of the whole total, including items the list does not show.

Markup. Wrap the list in `barlist` and make it an `ol.barlist__list`, because the order is the ranking. Each `li.barlist__row` holds, in this order:

- `barlist__b` with the name in `barlist__n` and one line of detail in `barlist__h` ("412 products · 18,240 orders"). The detail is `--text-muted` at 12px; keep it to metadata.
- `barlist__v`, the value in `--font-num` with tabular figures.
- `barlist__pct`, the share, in a fixed 4.5em column so the values above it line up down the list. Leave it out where a share means nothing, as with changes.
- Meter's bar, reused as it is: `<span class="bar" aria-hidden="true"><span style="width:60.9%"></span></span>`. Inside `barlist` it spans the full row under the label. The track is `--surface-sunken` and the fill `--accent`, as everywhere else `bar` appears.

States:

- **Links.** Make the name an `a.barlist__n` when the row opens something (the region's stores, the product's orders). It takes `--accent` and underlines on hover. Link the name only, not the value or the bar.
- **Top N with "Show all".** Render every row and put `hidden` on the rows past N. After the list, add `barlist__foot` with a `caption` ("Top 5 of 9 product lines") and a `button.link` that has `aria-expanded` and `aria-controls` pointing at the list. Pressing it removes `hidden`, sets `aria-expanded="true"` and changes its label to "Show top 5". Where the full list is long enough to need its own page, make the footer a link to that page instead.
- **Groups.** For two related rankings, such as increases and decreases, use one `barlist` per group with an `h4.barlist__t` title above its list. Sign every value ("+$182K", "−$124K" with a true minus sign), put the before and after in `barlist__h` ("$634K to $510K"), and scale all bars in both groups to the largest absolute change so their lengths compare.
- **Empty.** Replace the list with `p.barlist__empty` and say what is missing and for when: "No sales recorded for this store in May." An empty group keeps its title and gets its own `barlist__empty` ("No product line decreased.").

Use it for "largest N" panels on a dashboard: revenue by product line, sales by region, the biggest movers. Up to about ten rows read well; past that, use `Table` with sorting.

How it differs from its neighbours:

- **Meter** is one proportion of a fixed whole (82% of seats), coloured by state. A BarList row compares items with each other: the bar says how big the row is next to the largest row, and the share column carries the proportion of the total as text. A BarList bar is never toned with `bar--ok`, `bar--warn` or `bar--bad`.
- **LeaderRow** is a rail of people or things with a position numeral, an avatar and a one-line reason, and no magnitude. Use it when the order matters but the size of the gap does not. Use BarList when the reader needs to see how much bigger the first item is than the fifth.
- **BarChart** plots categories on an axis with gridlines. Use BarList where the labels are long or two-line, values need to be read exactly, and the panel is narrow.

Accessibility. The list is a real `ol`, so screen readers announce "list, 5 items" and each row's position. Every bar is `aria-hidden="true"`, because the value and the share are in the row as text; never let a bar be the only place a number appears. Name the panel with a heading (`card-title`) or `aria-labelledby` on its `section`. Say what the share is a share of in a caption above the list ("Shares are of all revenue in the month"). The "Show all" button follows the disclosure pattern: a `button` with `aria-expanded` and `aria-controls`, operated with Enter or Space.
