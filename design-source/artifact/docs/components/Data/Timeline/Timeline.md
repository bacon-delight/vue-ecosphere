# Timeline (Data)

A dated group with a tile, a heading pair, and nested entries under a running rule. Use it wherever a single subject has a sequence inside it — versions of a release, stages of a case, roles at an employer.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `tl`, `tl__b`, `tl__co`, `tl__d`, `tl__dot`, `tl__h`, `tl__item`, `tl__sh`, `tl__st`, `tl__sub`, `tl__subs`, `tl__tile`, `tl__when`

The `<i>` elements inside `tl__sh` are the dot separators — leave them empty and aria-hidden; the CSS draws them. The group date on top spans its children, so nested entries repeat only their own span.

## Examples
### Group

```html
<div class="tl"><p class="tl__when">Jun 2023 – Present · 3 yrs 2 mos</p>
  <div class="tl__item">
    <span class="tl__tile" aria-hidden="true">v4</span>
    <div class="tl__b">
      <p class="tl__co">Version 4</p>
      <p class="tl__h">Generally available</p>
      <div class="tl__subs">
        <div class="tl__sub">
          <span class="tl__dot" aria-hidden="true"></span>
          <p class="tl__st">4.12 — regional failover</p>
          <p class="tl__sh">Jul 2024 – Present · 2 yrs 1 mo<i aria-hidden="true"></i>Stable<i aria-hidden="true"></i>All regions</p>
          <p class="tl__d">Traffic now drains to the nearest healthy region without a manual cutover.</p>
        </div>
        <div class="tl__sub">
          <span class="tl__dot" aria-hidden="true"></span>
          <p class="tl__st">4.0 — first release</p>
          <p class="tl__sh">Jun 2023 – Aug 2023 · 3 mos<i aria-hidden="true"></i>Superseded<i aria-hidden="true"></i>eu-west-1</p>
          <p class="tl__d">Initial cut, single region, behind a flag for the first six weeks.</p>
        </div>
      </div>
    </div>
  </div></div>
```
