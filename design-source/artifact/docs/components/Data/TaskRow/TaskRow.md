# TaskRow (Data)

A row that owes you an action: media, a two-line body with a due date, then one primary and two outlined icon buttons. Taller and calmer than `ListRow` — use it where the list is a to-do, not an archive.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `avatar`, `btn`, `btn--primary`, `btn--sm`, `iconbtn`, `iconbtn--out`, `taskrow`, `taskrow__act`, `taskrow__b`, `taskrow__meta`, `taskrow__p`, `taskrow__s`, `taskrow__t`, `taskrow__top`, `taskrows`

Wrap the rows in `taskrows`: it owns the surface, the border and the dividers, so a row is never flush against whatever happens to contain it.

One `btn--primary` per row and it always names the action, never "OK". The two icon buttons are `iconbtn--out` so the row reads as three ranked choices rather than one button and two glyphs.

## Examples
### Rows

```html
<div class="taskrows">
<article class="taskrow">
  <span class="avatar" aria-hidden="true">01</span>
  <div class="taskrow__b">
    <div class="taskrow__top"><span class="taskrow__t">Certificate renewal</span><span class="taskrow__s">api.internal expires in 6 days</span></div>
    <p class="taskrow__p">Auto-renewal is off for this domain, so it needs a manual rotation before the expiry date.</p>
    <p class="taskrow__meta">Due <b>Jul 24</b></p>
  </div>
  <div class="taskrow__act">
    <button class="btn btn--primary btn--sm" type="button">Renew now</button>
    <button class="iconbtn iconbtn--out" type="button" title="Snooze" aria-label="Snooze Certificate renewal"><i class="ri-time-line" aria-hidden="true"></i></button>
    <button class="iconbtn iconbtn--out" type="button" title="Dismiss" aria-label="Dismiss Certificate renewal"><i class="ri-close-line" aria-hidden="true"></i></button>
  </div>
</article>
</div>
```
