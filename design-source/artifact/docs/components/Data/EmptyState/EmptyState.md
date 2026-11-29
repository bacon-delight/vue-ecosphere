# EmptyState (Data)

Icon, display headline, one line of help, one primary. Two jobs: a list that is empty because nothing exists yet, and a list that is empty because a filter emptied it — they need different copy and a different button.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `btn`, `btn--primary`, `empty`, `empty__h`, `empty__ico`, `empty__t`, `tries`

One `em` in the headline carries the accent; the rest stays in `--text-primary`. The helper line says what will fill the space or what to change — never "No data available", which tells the user nothing they cannot already see.

## Examples
### First run

```html
<div class="empty">
  <span class="empty__ico" aria-hidden="true"><i class="ri-inbox-line"></i></span>
  <h2 class="empty__t">Nothing here <em>yet</em>.</h2>
  <p class="empty__h">This list fills in as records arrive. You can also add the first one by hand.</p>
  <div class="tries"><button class="btn btn--primary" type="button"><i class="ri-add-line" aria-hidden="true"></i>Add a record</button></div>
</div>
```

### No results

```html
<div class="empty">
  <span class="empty__ico" aria-hidden="true"><i class="ri-search-line"></i></span>
  <h2 class="empty__t">No matches for <em>that filter</em>.</h2>
  <p class="empty__h">Three filters are active. Clearing the narrowest one usually brings results back.</p>
  <div class="tries"><button class="btn btn--primary" type="button"><i class="ri-refresh-line" aria-hidden="true"></i>Clear filters</button></div>
</div>
```
