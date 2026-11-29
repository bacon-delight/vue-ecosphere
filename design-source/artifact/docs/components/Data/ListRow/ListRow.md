# ListRow (Data)

The workhorse list row: leading toggle, avatar, a title/subtitle/preview block that truncates, a status badge, meta and an overflow button. Unread by default; add `is-read` to settle it back.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `avatar`, `avatar--sm`, `badge`, `badge--danger`, `badge--neutral`, `badge--success`, `badge--warning`, `badge__dot`, `iconbtn`, `iconbtn--sm`, `iconbtn--star`, `is-on`, `is-read`, `listrow`, `listrow__b`, `listrow__dash`, `listrow__dot`, `listrow__lead`, `listrow__meta`, `listrow__more`, `listrow__p`, `listrow__s`, `listrow__t`, `listrows`, `sr`

Order inside `listrow__b` is fixed: title, unread dot, subtitle, em-dash, preview. The preview is the only part that truncates, so the title and subtitle always survive a narrow column.

## Examples
### Rows

```html
<div class="listrows">
<div class="listrow" role="button" tabindex="0">
  <button class="iconbtn iconbtn--sm iconbtn--star listrow__lead is-on" type="button" aria-pressed="true" aria-label="Unstar Deploy request"><i class="ri-star-fill" aria-hidden="true"></i></button>
  <span class="avatar avatar--sm" aria-hidden="true">DR</span>
  <span class="listrow__b">
    <span class="listrow__t">Deploy request</span>
    <span class="listrow__dot" aria-hidden="true"></span><span class="sr">Unread</span>
    <span class="listrow__s">Release 4.12 to production</span>
    <span class="listrow__dash" aria-hidden="true">—</span>
    <span class="listrow__p">Two checks are still running. Approval unlocks once they pass.</span>
  </span>
  <span class="badge badge--warning"><span class="badge__dot" aria-hidden="true"></span>Pending</span>
  <span class="listrow__meta">2:20 PM</span>
  <button class="iconbtn iconbtn--sm listrow__more" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Actions for Deploy request"><i class="ri-more-2-fill" aria-hidden="true"></i></button>
</div>
<div class="listrow is-read" role="button" tabindex="0">
  <button class="iconbtn iconbtn--sm iconbtn--star listrow__lead" type="button" aria-pressed="false" aria-label="Star Access log"><i class="ri-star-line" aria-hidden="true"></i></button>
  <span class="avatar avatar--sm" aria-hidden="true">AL</span>
  <span class="listrow__b">
    <span class="listrow__t">Access log</span>
    
    <span class="listrow__s">Unrecognised sign-in from a new device</span>
    <span class="listrow__dash" aria-hidden="true">—</span>
    <span class="listrow__p">Location and device do not match this account’s recent history.</span>
  </span>
  <span class="badge badge--danger"><span class="badge__dot" aria-hidden="true"></span>Needs review</span>
  <span class="listrow__meta">9 Aug</span>
  <button class="iconbtn iconbtn--sm listrow__more" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Actions for Access log"><i class="ri-more-2-fill" aria-hidden="true"></i></button>
</div>
</div>
```
