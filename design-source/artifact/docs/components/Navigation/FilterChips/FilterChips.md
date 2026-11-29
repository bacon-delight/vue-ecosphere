# FilterChips (Navigation)

A row of filter chips; each chip opens a checkbox menu. A chip with a selection takes `is-on` and gains a clear button.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `check`, `chip`, `chip__lbl`, `chip__x`, `fil`, `filters`, `is-on`, `is-open`, `lbl`, `menu`, `menu__find`, `menu__list`, `menu__opt`, `on`

Each chip and its menu share a `fil` wrapper — that is the positioning context the menu is placed against, so a menu tracks its own chip rather than the row. Add `is-open` to show a menu; only one at a time.

Selected options take `on` and `aria-checked="true"`. Give the menu a `menu__find` search whenever the list can exceed about ten options. Four or five chips is the practical limit for one row — past that, the filters belong in a panel.

## Examples
### Filter chips, one menu open

```html
<div class="filters" role="group" aria-label="Filters">
  <div class="fil">
    <span class="chip is-on">
      <button class="chip__lbl" type="button" aria-haspopup="menu" aria-expanded="true"><span>Destination</span><i class="ri-arrow-down-s-line" aria-hidden="true"></i></button>
      <button class="chip__x" type="button" aria-label="Clear Destination"><i class="ri-close-line" aria-hidden="true"></i></button>
    </span>
    <div class="menu is-open" role="menu" aria-label="Destination">
      <div class="menu__find">
        <i class="ri-search-line" aria-hidden="true"></i>
        <input type="text" placeholder="Search destinations…" aria-label="Search destinations">
      </div>
      <div class="menu__list">
        <button class="menu__opt on" role="menuitemcheckbox" aria-checked="true" type="button">
          <span class="check" aria-hidden="true"><i class="ri-check-line" aria-hidden="true"></i></span>
          <span class="lbl">Primary cluster</span></button>
        <button class="menu__opt" role="menuitemcheckbox" aria-checked="false" type="button">
          <span class="check" aria-hidden="true"><i class="ri-check-line" aria-hidden="true"></i></span>
          <span class="lbl">Cold storage</span></button>
      </div>
    </div>
  </div>
  <div class="fil"><span class="chip"><button class="chip__lbl" type="button" aria-haspopup="menu" aria-expanded="false"><span>Status</span><i class="ri-arrow-down-s-line" aria-hidden="true"></i></button></span></div>
</div>
```
