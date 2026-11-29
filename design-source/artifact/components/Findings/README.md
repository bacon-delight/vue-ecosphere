# Findings

A short list of observations set beside a chart or a summary figure, each a toned icon, one plain statement and an optional link to the rows behind it.

You provide the findings, worked out from the data on screen, each with a tone, a statement and, where it helps, a link to the rows it is about. The component provides the row layout, the icon disc in each tone, the type and the link's place under its statement.

Markup. A `ul.findings` with an `aria-label` ("Findings") or a visible heading. Each `li.findings__row` holds:

- the icon, `i.findings__ico` with the tone's RemixIcon and `aria-hidden="true"`;
- `findings__b` with the statement in `p.findings__t`, starting with a `.sr` tone word;
- optionally `a.link.findings__a` under the statement, with an arrow (`ri-arrow-right-line arr`).

Tones. Set the tone on the row. Each tone has its own icon shape and its own word, so it never rests on colour alone:

| Row class | Icon | Shape | `.sr` word | Use for |
|---|---|---|---|---|
| `findings__row--danger` | `ri-error-warning-line` | circle with ! | "Problem:" | something wrong that needs action |
| `findings__row--warning` | `ri-alert-line` | triangle with ! | "Check:" | something to look at, possibly fine |
| `findings__row--success` | `ri-checkbox-circle-line` | circle with a tick | "Good:" | a check that passed |
| `findings__row` (neutral) | `ri-information-line` | circle with i | "Note:" | context, a trend or a share |

The icon sits on its tone's tint (`--danger-tint`, `--warning-tint`, `--success-tint`, or `--surface-sunken` for neutral) in the tone's colour. Keep to these four icons so a tone always looks the same from one panel to the next.

Statements. One sentence each, in plain words, with the figure that matters in `<b>`: "**West** sales fell **18%** from April, the largest drop of any region." Say what was found, not what to feel about it. Order the list by tone, problems first, and keep it to five or fewer; past that, the findings are a table of their own.

Link. "See 42 orders" opens the rows the finding is about, usually the table below filtered to them. Give the link `aria-describedby` pointing at its statement's `id`, so a screen reader lists "See 42 orders" with the reason, not as one of several identical links.

Compact. `findings--compact` drops the icon discs to bare 16px icons, tightens the gaps and sets the statement at 13px. Use it inside a card that already has a heading, or under a KPI figure. Use the default beside a chart, in a column of about 16rem or wider; below about 900px, stack the chart and the findings in one column.

When not to use it. A single message about the page or the data belongs in a `Notice`. Something the reader has just done belongs in a toast. A summary written as prose belongs in `insight`. Findings are a list of separate, checkable observations about the data on screen.

Accessibility. The list is a real `ul`, so a screen reader announces how many findings there are. The tone word is read before each statement, and the icon is hidden from assistive technology. The links are ordinary links in reading order, after their statements.
