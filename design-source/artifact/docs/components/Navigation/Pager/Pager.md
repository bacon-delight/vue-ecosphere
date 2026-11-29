# Pager (Navigation)

Result count with page buttons.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Source: the Ecosphere screen exports.

**Classes used:** `on`, `pager`, `pager__c`, `pager__n`, `pg`, `pg--gap`

## Examples
### Pager

```html
<div class="pager">
      <p class="pager__c">1–12 of 44</p>
      <div class="pager__n">
        <button class="pg" type="button" data-pg="0" disabled="" aria-label="Previous page">
          <i class="ri-arrow-left-s-line" aria-hidden="true"></i></button>
        <button class="pg on" type="button" data-pg="1" aria-current="page">1</button><button class="pg" type="button" data-pg="2">2</button><span class="pg pg--gap" aria-hidden="true">…</span><button class="pg" type="button" data-pg="4">4</button>
        <button class="pg" type="button" data-pg="2" aria-label="Next page">
          <i class="ri-arrow-right-s-line" aria-hidden="true"></i></button>
      </div></div>
```
